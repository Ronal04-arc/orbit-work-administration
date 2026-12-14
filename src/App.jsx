import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Activity, ArrowLeft, ArrowRight, CalendarDays, Check, ChevronRight, Copy, LayoutGrid, LogOut, MoreHorizontal, PanelLeftClose, PanelLeftOpen, Pencil, Plus, Search, Sparkles, Star, Trash2, X, BarChart3, Grip } from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { addDoc, collection, doc, onSnapshot, orderBy, query, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider, isFirebaseConfigured } from './firebase.js';
import './index.css';

const colors = ['#9a85ff', '#59c79b', '#e7ac58', '#e47e91', '#69a9e8'];
const makeStarter = () => ({ title: 'Mi tablero', description: 'Organiza tus tareas y mantén tus proyectos en movimiento.', color: colors[0], lists: [{ id: crypto.randomUUID(), name: 'Por hacer', color: '#9198a1', tasks: [] }, { id: crypto.randomUUID(), name: 'En progreso', color: '#8b7bff', tasks: [] }, { id: crypto.randomUUID(), name: 'Revisión', color: '#e6ab55', tasks: [] }, { id: crypto.randomUUID(), name: 'Completado', color: '#55bd94', tasks: [] }] });
const taskId = () => `ORB-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
const normalizeLists = (lists) => (Array.isArray(lists) ? lists : []).filter((list) => list && typeof list === 'object').map((list) => ({ ...list, id: typeof list.id === 'string' ? list.id : crypto.randomUUID(), name: typeof list.name === 'string' ? list.name.slice(0, 60) : 'Sin nombre', color: typeof list.color === 'string' ? list.color : colors[0], tasks: (Array.isArray(list.tasks) ? list.tasks : []).filter((task) => task && typeof task === 'object').map((task) => ({ ...task, id: typeof task.id === 'string' ? task.id : taskId(), title: typeof task.title === 'string' ? task.title.slice(0, 120) : 'Nueva tarea', description: typeof task.description === 'string' ? task.description.slice(0, 2000) : '', tags: (Array.isArray(task.tags) ? task.tags : []).filter((tag) => tag && typeof tag === 'object').map((tag) => ({ ...tag, id: typeof tag.id === 'string' ? tag.id : crypto.randomUUID(), name: typeof tag.name === 'string' ? tag.name.slice(0, 40) : '', color: typeof tag.color === 'string' ? tag.color : colors[0] })), checks: (Array.isArray(task.checks) ? task.checks : []).filter((check) => check && typeof check === 'object').map((check) => ({ ...check, id: typeof check.id === 'string' ? check.id : crypto.randomUUID(), text: typeof check.text === 'string' ? check.text.slice(0, 120) : '', done: Boolean(check.done) })) })) }));
const removeCollaborationFields = (value) => {
  if (Array.isArray(value)) return value.map(removeCollaborationFields);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).filter(([key]) => !['sharedWith', 'members', 'collaborators'].includes(key)).map(([key, entry]) => [key, removeCollaborationFields(entry)]));
};

function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [boards, setBoards] = useState([]);
  const [activeBoardId, setActiveBoardId] = useState(() => localStorage.getItem('orbit-active-board') || '');
  const [board, setBoard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [newBoardName, setNewBoardName] = useState('');
  const [creatingBoard, setCreatingBoard] = useState(false);
  const [newColumn, setNewColumn] = useState(false);
  const [columnDraft, setColumnDraft] = useState('');
  const [editingColumn, setEditingColumn] = useState('');
  const [columnValue, setColumnValue] = useState('');
  const [columnMenu, setColumnMenu] = useState('');
  const [taskModal, setTaskModal] = useState(null);
  const [tagDraft, setTagDraft] = useState('');
  const [checkDraft, setCheckDraft] = useState('');
  const [queryText, setQueryText] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('Todas');
  const [dateFilter, setDateFilter] = useState('');
  const [clock, setClock] = useState(new Date());
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [draggingTask, setDraggingTask] = useState('');
  const [activeView, setActiveView] = useState('Tablero');
  const [favorite, setFavorite] = useState(false);
  const [groupBy, setGroupBy] = useState('Estado');
  const initializedForUser = useRef('');
  const activeBoardRef = useRef(activeBoardId);
  const boardRef = useRef(board);
  activeBoardRef.current = activeBoardId;
  boardRef.current = board;

  useEffect(() => onAuthStateChanged(auth, (current) => { setUser(current); setAuthLoading(false); }), []);

  useEffect(() => {
    if (!user?.uid) { setBoards([]); setBoard(null); setLoading(false); initializedForUser.current = ''; return undefined; }
    setLoading(true);
    const savedId = localStorage.getItem('orbit-active-board') || '';
    const unsubscribe = onSnapshot(query(collection(db, 'users', user.uid, 'boards'), orderBy('createdAt', 'asc')), async (snapshot) => {
      if (snapshot.empty && initializedForUser.current !== user.uid) {
        initializedForUser.current = user.uid;
        try {
          const starter = makeStarter();
          const created = await addDoc(collection(db, 'users', user.uid, 'boards'), { ...starter, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
          localStorage.setItem('orbit-active-board', created.id);
          setBoards([{ ...starter, id: created.id }]);
          setBoard({ ...starter, id: created.id });
          setActiveBoardId(created.id);
        } catch (reason) { initializedForUser.current = ''; setError(reason.message); setLoading(false); }
        return;
      }
      const entries = snapshot.docs.map((item) => {
        const data = item.data();
        return { id: item.id, title: typeof data.title === 'string' ? data.title.slice(0, 60) : 'Mi tablero', description: typeof data.description === 'string' ? data.description.slice(0, 2000) : '', color: typeof data.color === 'string' ? data.color : colors[0], lists: removeCollaborationFields(normalizeLists(data.lists)), createdAt: data.createdAt, updatedAt: data.updatedAt };
      });
      initializedForUser.current = user.uid;
      setBoards(entries);
      const currentId = activeBoardRef.current;
      const chosenId = entries.some((entry) => entry.id === currentId) ? currentId : entries.some((entry) => entry.id === savedId) ? savedId : entries[0]?.id || '';
      if (chosenId !== currentId) setActiveBoardId(chosenId);
      localStorage.setItem('orbit-active-board', chosenId);
      setBoard(entries.find((entry) => entry.id === chosenId) || null);
      setLoading(false);
    }, (reason) => { setError(reason.message); setLoading(false); });
    return unsubscribe;
  }, [user]);

  useEffect(() => { const timer = setInterval(() => setClock(new Date()), 1000); return () => clearInterval(timer); }, []);

  useEffect(() => {
    const closeOnEscape = (event) => { if (event.key === 'Escape') { setTaskModal(null); setNewColumn(false); setColumnMenu(''); } };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, []);

  useEffect(() => {
    if (!user || !board?.id) return;
    const timer = setTimeout(() => setSavedFeedback(false), 1800);
    return () => clearTimeout(timer);
  }, [savedFeedback, user, board?.id]);

  const safeLists = normalizeLists(board?.lists);
  const tasks = useMemo(() => safeLists.flatMap((list) => list.tasks.map((task) => ({ ...task, listId: list.id, listName: list.name }))), [board]);
  const completedCount = safeLists.filter((list) => /completad/i.test(list.name)).flatMap((list) => list.tasks).length;
  const progress = tasks.length ? Math.round(completedCount / tasks.length * 100) : 0;
  const today = new Date().toISOString().slice(0, 10);
  const visibleLists = safeLists.map((list) => ({ ...list, tasks: list.tasks.filter((task) => {
    const matchesText = `${task.title} ${task.description || ''} ${(task.tags || []).map((tag) => tag.name).join(' ')}`.toLowerCase().includes(queryText.toLowerCase());
    const matchesPriority = priorityFilter === 'Todas' || task.priority === priorityFilter;
    const matchesDate = !dateFilter || (task.due && (dateFilter === 'today' ? task.due === today : task.due < today));
    return matchesText && matchesPriority && matchesDate;
  }) }));
  const updateBoard = (fn) => {
    const current = boardRef.current;
    if (!user?.uid || !current?.id) return;
    const next = fn(current);
    if (next === current) return;
    boardRef.current = next;
    setBoard(next);
    setBoards((items) => items.map((item) => item.id === next.id ? next : item));
    setDoc(doc(db, 'users', user.uid, 'boards', next.id), { title: (next.title || 'Mi tablero').trim().slice(0, 60) || 'Mi tablero', description: (next.description || '').slice(0, 2000), color: next.color || colors[0], lists: removeCollaborationFields(normalizeLists(next.lists)), updatedAt: serverTimestamp() }, { merge: true })
      .then(() => setSavedFeedback(true)).catch((reason) => setError(reason.message));
  };
  const updateTask = (id, patch) => updateBoard((current) => ({ ...current, lists: normalizeLists(current.lists).map((list) => ({ ...list, tasks: list.tasks.map((task) => task.id === id ? { ...task, ...patch } : task) })) }));

  const createBoard = async (event) => {
    event.preventDefault();
    const name = newBoardName.trim().slice(0, 60);
    if (!name || !user?.uid) return;
    const fresh = makeStarter();
    fresh.title = name;
    fresh.color = colors[boards.length % colors.length];
    try {
      const created = await addDoc(collection(db, 'users', user.uid, 'boards'), { ...fresh, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      localStorage.setItem('orbit-active-board', created.id);
      setBoard({ ...fresh, id: created.id });
      setActiveBoardId(created.id);
      setNewBoardName(''); setCreatingBoard(false); setDrawerOpen(false);
    } catch (reason) { setError(reason.message); }
  };
  const selectBoard = (id) => { setActiveBoardId(id); activeBoardRef.current = id; localStorage.setItem('orbit-active-board', id); setBoard(boards.find((item) => item.id === id) || null); setDrawerOpen(false); setTaskModal(null); };
  const createColumn = (event) => { event.preventDefault(); const name = columnDraft.trim().slice(0, 60); if (!name) return; updateBoard((current) => { const lists = normalizeLists(current.lists); return { ...current, lists: [...lists, { id: crypto.randomUUID(), name, color: colors[lists.length % colors.length], tasks: [] }] }; }); setColumnDraft(''); setNewColumn(false); };
  const saveColumnName = (id) => { const name = columnValue.trim().slice(0, 60); if (name) updateBoard((current) => ({ ...current, lists: normalizeLists(current.lists).map((list) => list.id === id ? { ...list, name } : list) })); setEditingColumn(''); };
  const moveColumn = (id, direction) => updateBoard((current) => { const index = current.lists.findIndex((list) => list.id === id); const target = index + direction; if (target < 0 || target >= current.lists.length) return current; const lists = [...current.lists]; [lists[index], lists[target]] = [lists[target], lists[index]]; return { ...current, lists }; });
  const emptyColumn = (id) => { if (window.confirm('¿Vaciar todas las tarjetas de esta columna?')) updateBoard((current) => ({ ...current, lists: current.lists.map((list) => list.id === id ? { ...list, tasks: [] } : list) })); setColumnMenu(''); };
  const deleteColumn = (id) => { const list = safeLists.find((item) => item.id === id); if (list && window.confirm(`¿Eliminar «${list.name}» y sus tarjetas?`)) updateBoard((current) => ({ ...current, lists: normalizeLists(current.lists).filter((item) => item.id !== id) })); setColumnMenu(''); };
  const addTask = (listId) => { if (!user?.uid || !listId) return; const task = { id: taskId(), title: 'Nueva tarea', description: '', priority: 'Media', due: '', tags: [], checks: [] }; updateBoard((current) => ({ ...current, lists: normalizeLists(current.lists).map((list) => list.id === listId ? { ...list, tasks: [...list.tasks, task] } : list) })); setTaskModal(task); };
  const changeTaskList = (taskIdValue, listId) => updateBoard((current) => { let moved; const lists = current.lists.map((list) => ({ ...list, tasks: list.tasks.filter((task) => { if (task.id === taskIdValue) { moved = task; return false; } return true; }) })); const destination = lists.find((list) => list.id === listId); if (moved && destination) destination.tasks.push(moved); return { ...current, lists }; });
  const removeTask = () => { if (!taskModal || !window.confirm('¿Eliminar esta tarea?')) return; updateBoard((current) => ({ ...current, lists: current.lists.map((list) => ({ ...list, tasks: list.tasks.filter((task) => task.id !== taskModal.id) })) })); setTaskModal(null); };
  const duplicateTask = () => {
    if (!taskModal) return;
    const source = taskModal;
    const copy = { ...source, id: taskId(), title: `${source.title} (copia)`, tags: (source.tags || []).map((tag) => ({ ...tag, id: crypto.randomUUID() })), checks: (source.checks || []).map((check) => ({ ...check, id: crypto.randomUUID() })) };
    updateBoard((current) => ({ ...current, lists: current.lists.map((list) => list.id === source.listId ? { ...list, tasks: [...list.tasks, copy] } : list) }));
    setTaskModal({ ...copy, listId: source.listId });
  };

  if (authLoading) return <div className="auth-screen"><div className="auth-loading"><Sparkles /><p>Preparando tu espacio…</p></div></div>;
  if (!user) return <div className="auth-screen"><motion.main className="login-card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}><div className="login-brand"><span className="brand-icon"><Sparkles size={16} /></span>orbit<span className="brand-dot">.</span></div><div className="login-orbit"><div className="login-orbit-core"><LayoutGrid /></div><i /><i /><i /></div><span className="login-eyebrow">TU ESPACIO PERSONAL</span><h1>Todo en su lugar.<br /><em>Tus proyectos, en movimiento.</em></h1><p>Un tablero claro para organizar tus ideas, avanzar proyectos y celebrar cada entrega.</p>{!isFirebaseConfigured && <div className="auth-notice">Configura Firebase en <b>.env.local</b> para activar el acceso.</div>}{error && <div className="auth-error">{error}</div>}<button className="google-login" disabled={!isFirebaseConfigured} onClick={() => signInWithPopup(auth, googleProvider).catch((reason) => setError(reason.message))}>Continuar con Google <ArrowRight size={16} /></button></motion.main></div>;
  if (loading || !board) return <div className="auth-screen"><div className="auth-loading"><span className="brand-icon"><Sparkles size={18} /></span><p>{error ? `No se pudo cargar: ${error}` : 'Sincronizando tus tableros…'}</p><button className="text-action" onClick={() => signOut(auth)}>Cerrar sesión</button></div></div>;

  return <div className="app-shell orbit-shell">
    <AnimatePresence>{drawerOpen && <motion.div className="drawer-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawerOpen(false)} />}</AnimatePresence>
    <motion.aside className={`sidebar orbit-sidebar ${sidebarOpen ? '' : 'collapsed'} ${drawerOpen ? 'drawer-open' : ''}`} animate={{ width: sidebarOpen ? 268 : 72 }} transition={{ duration: 0.3 }}>
      <div className="side-top"><div className="brand"><span className="brand-icon"><Sparkles size={16} /></span>{sidebarOpen && <span>orbit<span className="brand-dot">.</span></span>}</div><button className="icon-btn collapse" onClick={() => setSidebarOpen((open) => !open)} aria-label={sidebarOpen ? 'Contraer menú' : 'Abrir menú'} title={sidebarOpen ? 'Contraer menú' : 'Abrir menú'}>{sidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}</button></div>
      {sidebarOpen && <><div className="section-label">TUS TABLEROS <button className="tiny-btn" aria-label="Nuevo tablero" onClick={() => setCreatingBoard((open) => !open)}><Plus size={14} /></button></div><div className="board-nav">{boards.map((item) => <button key={item.id} className={`side-link ${item.id === board.id ? 'active' : ''}`} onClick={() => selectBoard(item.id)}><i className="board-nav-dot" style={{ background: item.color || colors[0] }} /><span title={item.title}>{item.title}</span></button>)}</div>{creatingBoard && <form className="new-board-form" onSubmit={createBoard}><input autoFocus value={newBoardName} onChange={(event) => setNewBoardName(event.target.value.slice(0, 60))} placeholder="Nombre del tablero" maxLength={60} /><div className="color-options">{colors.map((color) => <span key={color} style={{ background: color }} />)}</div><button className="add-task-btn" disabled={!newBoardName.trim()}>Crear tablero</button></form>}<button className="side-link" onClick={() => setCreatingBoard(true)}><Plus size={17} /><span>Nuevo tablero</span></button><div className="side-bottom"><div className="profile"><img className="user-photo" src={user.photoURL || ''} alt="" /><span><b>{user.displayName || 'Mi cuenta'}</b><small>{user.email}</small></span><button className="profile-logout" onClick={() => signOut(auth)} aria-label="Cerrar sesión"><LogOut size={15} /></button></div></div></>}
    </motion.aside>
    <main className="main-area orbit-main">
      <header className="topbar orbit-topbar"><button className="icon-btn mobile-menu" onClick={() => { setSidebarOpen(true); setDrawerOpen(true); }} aria-label="Abrir tableros"><PanelLeftOpen size={19} /></button><div className="crumbs"><span>Mi espacio</span><ChevronRight size={14} /><span>Tableros</span><ChevronRight size={14} /><b>{board.title}</b></div><div className="top-actions"><button className="icon-btn" title="Ayuda"><Activity size={16} /></button><label className="search-box"><Search size={16} /><input placeholder="Buscar tareas…" value={queryText} onChange={(event) => setQueryText(event.target.value)} /></label><img className="top-user-photo" src={user.photoURL || ''} alt={user.displayName || 'Usuario'} /><button className="icon-btn" aria-label="Cerrar sesión" title="Cerrar sesión" onClick={() => signOut(auth)}><LogOut size={16} /></button></div></header>
      <section className="board-head"><div className="head-main"><div className="board-title-row"><span className="board-symbol" style={{ color: board.color || colors[0] }}><Sparkles size={18} /></span><input aria-label="Nombre del tablero" maxLength={60} value={board.title || ''} onBlur={() => updateBoard((current) => ({ ...current, title: (current.title || '').trim().slice(0, 60) || 'Mi tablero' }))} onChange={(event) => updateBoard((current) => ({ ...current, title: event.target.value.slice(0, 60) }))} /><button className={`icon-btn favorite-btn ${favorite ? 'is-favorite' : ''}`} onClick={() => setFavorite((value) => !value)} aria-label="Marcar como favorito"><Star size={17} fill={favorite ? 'currentColor' : 'none'} /></button><button className="icon-btn" aria-label="Más opciones"><MoreHorizontal size={18} /></button><span className="save-indicator">{savedFeedback ? 'Guardado en la nube ✓' : 'Sincronizado'}</span><span className="clock-widget">{new Intl.DateTimeFormat('es-ES', { weekday: 'short', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }).format(clock)}</span></div><p>{board.description || 'Organiza tus tareas y mantén tus proyectos en movimiento.'}</p><div className="head-meta"><span className="meta-chip sprint-chip"><Sparkles size={13} /> Sprint actual</span><span className="meta-chip"><CalendarDays size={13} /> 9–20 dic</span><span className="meta-chip"><LayoutGrid size={13} /> {safeLists.length} columnas</span><div className="avatar-stack">{user.photoURL ? <img className="avatar" src={user.photoURL} alt={user.displayName || "Tu cuenta"} /> : <span className="avatar avatar-initial">{(user.displayName || user.email || "T").charAt(0).toUpperCase()}</span>}</div><span className="meta-chip">{tasks.length} tareas</span></div></div><div className="sprint-progress" aria-label={`${progress}% completado`}><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="22" /><circle className="progress-ring" cx="26" cy="26" r="22" style={{ strokeDasharray: `${progress * 1.382} 138.2` }} /></svg><b>{progress}%</b><small>Sprint</small></div></section>
      <div className="toolbar orbit-toolbar"><div className="views"><button className={`view-btn ${activeView === 'Tablero' ? 'selected' : ''}`} onClick={() => setActiveView('Tablero')}><LayoutGrid size={16} /> Tablero</button><button className={`view-btn ${activeView === 'Cronología' ? 'selected' : ''}`} onClick={() => setActiveView('Cronología')}><Activity size={16} /> Cronología</button><button className={`view-btn ${activeView === 'Análisis' ? 'selected' : ''}`} onClick={() => setActiveView('Análisis')}><BarChart3 size={16} /> Análisis</button></div><div className="tools"><select className="quick-filter" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)} aria-label="Filtrar prioridad"><option>Todas</option><option>Alta</option><option>Urgente</option></select><select className="quick-filter" value={dateFilter} onChange={(event) => setDateFilter(event.target.value)} aria-label="Filtrar por fecha"><option value="">Filtros</option><option value="overdue">Solo vencidas</option><option value="today">Para hoy</option></select><label className="group-control"><Grip size={14} /><select className="quick-filter" value={groupBy} onChange={(event) => setGroupBy(event.target.value)} aria-label="Agrupar tareas"><option>Estado</option><option>Prioridad</option></select></label><span className="meta-chip">{progress}% completado</span><button className="add-task-btn toolbar-new-task" onClick={() => addTask(board.lists[0]?.id)}><Plus size={15} /> Nueva tarea</button><button className="icon-btn" aria-label="Más acciones"><MoreHorizontal size={18} /></button></div></div>
      {activeView === 'Tablero' ? <AnimatePresence mode="wait"><motion.section key={board.id} className="columns orbit-columns" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0, transition: { duration: 0.15 } }} exit={{ opacity: 0, transition: { duration: 0.15 } }}>{visibleLists.map((list) => <motion.article layout key={list.id} className={`kanban-column ${draggingTask ? 'drop-ready' : ''}`} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); if (draggingTask) changeTaskList(draggingTask, list.id); setDraggingTask(''); }}><header className="column-head"><div className="column-name"><i style={{ background: list.color || colors[0] }} />{editingColumn === list.id ? <input autoFocus value={columnValue} maxLength={60} onChange={(event) => setColumnValue(event.target.value.slice(0, 60))} onBlur={() => saveColumnName(list.id)} onKeyDown={(event) => { if (event.key === 'Enter') saveColumnName(list.id); if (event.key === 'Escape') setEditingColumn(''); }} /> : <><h2 onDoubleClick={() => { setEditingColumn(list.id); setColumnValue(list.name); }}>{list.name}</h2><button className="tiny-btn" title="Renombrar columna" onClick={() => { setEditingColumn(list.id); setColumnValue(list.name); }}><Pencil size={14} /></button></>}<span className="count-badge">{list.tasks.length}</span></div><div className="column-actions"><button className="tiny-btn" title="Añadir tarea" onClick={() => addTask(list.id)}><Plus size={15} /></button><button className="tiny-btn" title="Opciones de columna" onClick={() => setColumnMenu(columnMenu === list.id ? '' : list.id)}><MoreHorizontal size={17} /></button>{columnMenu === list.id && <div className="column-menu"><button onClick={() => { setEditingColumn(list.id); setColumnValue(list.name); setColumnMenu(''); }}><Pencil size={14} /> Renombrar columna</button><button onClick={() => { moveColumn(list.id, -1); setColumnMenu(''); }}><ArrowLeft size={14} /> Mover a la izquierda</button><button onClick={() => { moveColumn(list.id, 1); setColumnMenu(''); }}><ArrowRight size={14} /> Mover a la derecha</button><button onClick={() => emptyColumn(list.id)}><X size={14} /> Vaciar tarjetas</button><button className="danger-action" onClick={() => deleteColumn(list.id)}><Trash2 size={14} /> Eliminar columna</button></div>}</div></header><div className="cards">{list.tasks.map((task) => { const completed = (task.checks || []).filter((check) => check.done).length; const totalChecks = (task.checks || []).length; const dueClass = task.due && new Date(`${task.due}T23:59:59`) < new Date() ? 'overdue' : task.due && new Date(`${task.due}T23:59:59`) - Date.now() < 3 * 86400000 ? 'due-soon' : ''; const dueLabel = task.due ? new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short' }).format(new Date(`${task.due}T12:00:00`)) : ''; return <motion.button layout key={task.id} draggable onDragStart={(event) => { event.dataTransfer.effectAllowed = 'move'; setDraggingTask(task.id); }} onDragEnd={() => setDraggingTask('')} className={`task-card ${draggingTask === task.id ? 'dragging' : ''}`} onClick={() => setTaskModal({ ...task, listId: list.id })}>{task.cover && <div className="card-cover" style={{ backgroundImage: `linear-gradient(135deg, ${task.cover}, #22202d)` }} />}<div className="task-card-id">{task.id}</div><h3>{task.title}</h3>{task.description && <p className="task-description-preview">{task.description}</p>}{(task.tags || []).length > 0 && <div className="tag-row">{task.tags.map((tag) => <span className="tag" key={tag.id} style={{ '--tag-color': tag.color }}><i />{tag.name}</span>)}</div>}{totalChecks > 0 && <div className="task-check-progress"><span>{completed}/{totalChecks} subtareas</span><b>{Math.round(completed / totalChecks * 100)}%</b><div className="progress-track"><i style={{ width: `${completed / totalChecks * 100}%` }} /></div></div>}<div className="task-card-footer">{task.due ? <span className={`due ${dueClass}`}><CalendarDays size={13} /> {dueLabel}</span> : <span className={`priority-pill priority-${(task.priority || 'Media').toLowerCase()}`}>{task.priority || 'Media'}</span>}<span className="card-social"><span className={`priority-pill priority-${(task.priority || "Media").toLowerCase()}`}>{task.priority || "Media"}</span></span></div></motion.button>; })}<button className="add-card" onClick={() => addTask(list.id)}><Plus size={15} /> Añadir tarea</button></div></motion.article>)}<button className="add-column" onClick={() => setNewColumn(true)}><Plus size={16} /> Añadir columna</button></motion.section></AnimatePresence> : <section className="integrated-view"><div className="integrated-view-heading"><span className="view-icon">{activeView === 'Cronología' ? <Activity size={19} /> : <BarChart3 size={19} />}</span><div><h2>{activeView}</h2><p>{activeView === 'Cronología' ? 'Vista integrada de tareas ordenadas por fecha límite.' : 'Resumen del avance de este tablero.'}</p></div></div>{activeView === 'Cronología' ? <div className="timeline-list">{tasks.filter((task) => task.due).sort((a, b) => a.due.localeCompare(b.due)).map((task) => <button className="timeline-row" key={task.id} onClick={() => setTaskModal(task)}><span className="timeline-date">{new Intl.DateTimeFormat('es-ES', { day: '2-digit', month: 'short' }).format(new Date(`${task.due}T12:00:00`))}</span><span className="timeline-dot" /><span className="timeline-task"><b>{task.title}</b><small>{task.listName}</small></span><span className="priority-pill">{task.priority || 'Media'}</span></button>)}</div> : <div className="analysis-grid"><article><small>Tareas totales</small><b>{tasks.length}</b></article><article><small>Completadas</small><b>{completedCount}</b></article><article><small>En progreso</small><b>{tasks.filter((task) => /progreso/i.test(task.listName)).length}</b></article><article><small>Avance del sprint</small><b>{progress}%</b></article></div>}</section>}
      <footer className="board-footer"><span>{tasks.length} tarjetas en este tablero</span><span>Guardado automáticamente en Firestore</span></footer>
    </main>
    <AnimatePresence>{newColumn && <motion.div className="modal-backdrop help-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) setNewColumn(false); }}><motion.form className="help-card dialog-card" onSubmit={createColumn} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 8, opacity: 0 }}><h2>Nueva columna</h2><input autoFocus className="description-input" placeholder="Nombre de la columna" value={columnDraft} onChange={(event) => setColumnDraft(event.target.value)} /><div className="dialog-actions"><button type="button" className="tool-btn" onClick={() => setNewColumn(false)}>Cancelar</button><button className="add-task-btn">Añadir columna</button></div></motion.form></motion.div>}</AnimatePresence>
    <AnimatePresence>{taskModal && <motion.div className="modal-backdrop task-modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(event) => { if (event.target === event.currentTarget) setTaskModal(null); }}><motion.section className="task-editor" initial={{ y: 18, opacity: 0, scale: 0.98 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 10, opacity: 0 }}><header><span className="crumb-small">TAREA <span>·</span> {taskModal.id}</span><div><button className="icon-btn" onClick={duplicateTask} aria-label="Duplicar tarea" title="Duplicar tarea"><Copy size={16} /></button><button className="icon-btn" onClick={removeTask} aria-label="Eliminar tarea"><Trash2 size={17} /></button><button className="icon-btn" onClick={() => setTaskModal(null)} aria-label="Cerrar"><X size={18} /></button></div></header><div className="task-editor-content"><div className="task-editor-main"><input className="inspector-title" value={taskModal.title || ""} maxLength={120} onBlur={() => { const title = (taskModal.title || "").trim().slice(0, 120) || "Nueva tarea"; setTaskModal((current) => ({ ...current, title })); updateTask(taskModal.id, { title }); }} onChange={(event) => { const title = event.target.value.slice(0, 120); setTaskModal((current) => ({ ...current, title })); updateTask(taskModal.id, { title }); }} /><label className="editor-field"><span>Descripción</span><textarea value={taskModal.description || ''} maxLength={2000} placeholder="Añade una descripción detallada…" onChange={(event) => { const description = event.target.value; setTaskModal((current) => ({ ...current, description })); updateTask(taskModal.id, { description }); }} /></label><div className="editor-field"><span>Etiquetas</span><div className="tag-row">{(taskModal.tags || []).map((tag) => <button type="button" className="tag removable-tag" key={tag.id} style={{ '--tag-color': tag.color }} onClick={() => { const tags = taskModal.tags.filter((entry) => entry.id !== tag.id); setTaskModal((current) => ({ ...current, tags })); updateTask(taskModal.id, { tags }); }}>{tag.name}<X size={12} /></button>)}</div><form className="inline-add" onSubmit={(event) => { event.preventDefault(); const name = tagDraft.trim(); if (!name) return; const tag = { id: crypto.randomUUID(), name, color: colors[(taskModal.tags || []).length % colors.length] }; const tags = [...(taskModal.tags || []), tag]; setTaskModal((current) => ({ ...current, tags })); updateTask(taskModal.id, { tags }); setTagDraft(''); }}><input value={tagDraft} maxLength={40} onChange={(event) => setTagDraft(event.target.value.slice(0, 40))} placeholder="Nueva etiqueta…" /><button aria-label="Añadir etiqueta"><Plus size={15} /></button></form></div><div className="editor-field"><span>Subtareas <small>{(taskModal.checks || []).filter((check) => check.done).length}/{(taskModal.checks || []).length}</small></span>{taskModal.checks?.length > 0 && <div className="progress-track"><i style={{ width: `${taskModal.checks.filter((check) => check.done).length / taskModal.checks.length * 100}%` }} /></div>}{(taskModal.checks || []).map((check) => <div className="editor-check" key={check.id}><button className={`checkbox ${check.done ? 'checked' : ''}`} onClick={() => { const checks = taskModal.checks.map((entry) => entry.id === check.id ? { ...entry, done: !entry.done } : entry); setTaskModal((current) => ({ ...current, checks })); updateTask(taskModal.id, { checks }); }}>{check.done && <Check size={12} />}</button><span className={check.done ? 'is-done' : ''}>{check.text}</span><button className="tiny-btn" onClick={() => { const checks = taskModal.checks.filter((entry) => entry.id !== check.id); setTaskModal((current) => ({ ...current, checks })); updateTask(taskModal.id, { checks }); }} aria-label="Eliminar subtarea"><X size={14} /></button></div>)}<form className="inline-add" onSubmit={(event) => { event.preventDefault(); const text = checkDraft.trim(); if (!text) return; const checks = [...(taskModal.checks || []), { id: crypto.randomUUID(), text, done: false }]; setTaskModal((current) => ({ ...current, checks })); updateTask(taskModal.id, { checks }); setCheckDraft(''); }}><input value={checkDraft} maxLength={120} onChange={(event) => setCheckDraft(event.target.value.slice(0, 120))} placeholder="Añadir subtarea…" /><button aria-label="Añadir subtarea"><Plus size={15} /></button></form></div></div><aside className="task-editor-meta"><label className="editor-field"><span>Columna</span><select value={taskModal.listId} onChange={(event) => { const listId = event.target.value; changeTaskList(taskModal.id, listId); setTaskModal((current) => ({ ...current, listId })); }}><option value="" disabled>Elegir columna</option>{board.lists.map((list) => <option key={list.id} value={list.id}>{list.name}</option>)}</select></label><label className="editor-field"><span>Prioridad</span><select value={taskModal.priority || 'Media'} onChange={(event) => { const priority = event.target.value; setTaskModal((current) => ({ ...current, priority })); updateTask(taskModal.id, { priority }); }}><option>Baja</option><option>Media</option><option>Alta</option><option>Urgente</option></select></label><label className="editor-field"><span>Fecha límite</span><input type="date" value={taskModal.due || ''} onChange={(event) => { const due = event.target.value; setTaskModal((current) => ({ ...current, due })); updateTask(taskModal.id, { due }); }} /></label></aside></div><footer><button className="danger-text" onClick={removeTask}><Trash2 size={15} /> Eliminar tarea</button><button className="add-task-btn" onMouseDown={(event) => event.preventDefault()} onClick={() => setTaskModal(null)}>Listo</button></footer></motion.section></motion.div>}</AnimatePresence>
    {error && <div className="error-toast" role="status">{error}<button onClick={() => setError('')}><X size={14} /></button></div>}
  </div>;
}

export default App;
