import { useState, useCallback, useRef } from 'react';
import { CardTask } from './CardTask';
import { AddCard } from './AddCard';
import { Droppable, Draggable } from 'react-beautiful-dnd';
import './ContainerTask.css';
import PropTypes from 'prop-types';

export function ContainerTask({ listId, listName, listTasks, onTaskClick, onAddTask, onListNameChange, onMenuToggle}) {
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTaskName, setNewTaskName] = useState('');
  const [editableListName, setEditableListName] = useState(listName);

  const handleAddTask = useCallback(() => {
    if (newTaskName.trim()) {
      onAddTask(listId, newTaskName);
      setNewTaskName('');
      setShowAddTask(false);
    }
  }, [newTaskName, listId, onAddTask]);

  const handleShowAddTask = useCallback(() => setShowAddTask(true), []);
  const handleCancelAddTask = useCallback(() => {
    setNewTaskName('');
    setShowAddTask(false);
  }, []);

  const handleListNameChange = useCallback((e) => {
    const newName = e.target.value;
    setEditableListName(newName);
    onListNameChange(listId, newName);
  }, [listId, onListNameChange]);

  const localButtonRef = useRef(null); // Cambia esto si tienes múltiples botones

  const handleMenuToggle = useCallback(() => {
    onMenuToggle(listId, localButtonRef); // Pasa la referencia local
  }, [listId, onMenuToggle]);
  
  return (
    <div className='container-task'>
      <div className='container-task-body'>
        <div className='container-task-header'>
          <textarea
            className='container-task-title'
            value={editableListName}
            onChange={handleListNameChange}
          />
          <button className='btn container-task-menu' ref={localButtonRef} onClick={handleMenuToggle}>...</button>
        </div>
        <Droppable droppableId={listId} type="task">
          {(provided) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className='container-task-content'
            >
              <ul className='container-task-list'>
                {listTasks.map((task, index) => (
                  <Draggable key={task.id} draggableId={task.id} index={index}>
                    {(provided) => (
                      <li
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        className='task'
                      >
                        <CardTask
                          cardName={task.title}
                          cardColor={task.fondo}
                          onClick={() => onTaskClick(task, listId)}
                        />
                      </li>
                    )}
                  </Draggable>
                ))}
                {provided.placeholder}
              </ul>
            </div>
          )}
        </Droppable>
        <div className='container-task-add'>
          <AddCard
            showAddList={showAddTask}
            newListName={newTaskName}
            onShowAddList={handleShowAddTask}
            onAddList={handleAddTask}
            onCancelAddList={handleCancelAddTask}
            onNewListNameChange={(e) => setNewTaskName(e.target.value)}
            btnName='card'
          />
        </div>
      </div>
    </div>
  );
}

ContainerTask.propTypes = {
  listId: PropTypes.string.isRequired,
  listName: PropTypes.string.isRequired,
  listTasks: PropTypes.array.isRequired,
  onTaskClick: PropTypes.func.isRequired,
  onAddTask: PropTypes.func.isRequired,
  onListNameChange: PropTypes.func.isRequired,
  onMenuToggle: PropTypes.func.isRequired
};

export default ContainerTask;
