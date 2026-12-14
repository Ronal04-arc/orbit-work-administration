import { useState, useCallback } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';

import { ContainerTask } from './ContainerTask';
import { AddCard } from './AddCard';

import PropTypes from 'prop-types';
import './index.css';

export function GlobalTasks({data, onAddList, onAddTask, onListNameChange, onTaskClick, onListReorder, onTaskReorder, onDeleteList, onMenuToggle}) {
  const [showAddList, setShowAddList] = useState(false);
  const [newListName, setNewListName] = useState('');

  const handleShowAddList = useCallback(() => setShowAddList(true), []);
  const handleCancelAddList = useCallback(() => setShowAddList(false), []);
  const handleNewListNameChange = useCallback((e) => setNewListName(e.target.value), []);

  const handleSaveNewList = useCallback(() => {
    if (newListName.trim()) {
      onAddList(newListName);
      setNewListName('');
      setShowAddList(false);
    }
  }, [newListName, onAddList]);

  const handleDragEnd = useCallback((result) => {
    const { source, destination } = result;

    // No destination
    if (!destination) return;

    // Reordering lists
    if (source.droppableId === 'droppable-tasks' && destination.droppableId === 'droppable-tasks') {
        onListReorder(source.index, destination.index);
    }
    // Moving tasks within the same list
    else if (source.droppableId === destination.droppableId) {
        const listId = source.droppableId;
        onTaskReorder(listId, listId, source.index, destination.index);
    }
    // Moving tasks between lists
    else if (source.droppableId !== destination.droppableId) {
        const sourceListId = source.droppableId;
        const destinationListId = destination.droppableId;

        onTaskReorder(sourceListId, destinationListId, source.index, destination.index);
    }
  }, [onListReorder, onTaskReorder]);


  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <Droppable droppableId="droppable-tasks" direction="horizontal" type="list">
        {(provided) => (
          <div
            className="container-global-tasks"
            ref={provided.innerRef}
            {...provided.droppableProps}
          >
            <ul className="container-tasks-list">
              {data.lists.map((list, index) => (
                <Draggable key={list.id} draggableId={list.id} index={index}>
                  {(provided) => (
                    <li
                      ref={provided.innerRef}
                      {...provided.draggableProps}
                      {...provided.dragHandleProps}
                      className="container-tasks-list-li"
                    >
                      <ContainerTask
                        listId={list.id}
                        listName={list.name}
                        listTasks={list.tasks}
                        onTaskClick={onTaskClick}
                        onAddTask={onAddTask}
                        onListNameChange={onListNameChange}
                        onDeleteList={onDeleteList}
                        onMenuToggle={onMenuToggle}
                      />
                    </li>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
              <li className="container-tasks-list-li">
                <AddCard
                  showAddList={showAddList}
                  newListName={newListName}
                  onShowAddList={handleShowAddList}
                  onAddList={handleSaveNewList}
                  onCancelAddList={handleCancelAddList}
                  onNewListNameChange={handleNewListNameChange}
                  btnName="list"
                />
              </li>
            </ul>
          </div>
        )}
      </Droppable>
    </DragDropContext>
  );
}

GlobalTasks.propTypes = {
  data: PropTypes.object.isRequired,
  onAddList: PropTypes.func.isRequired,
  onAddTask: PropTypes.func.isRequired,
  onListNameChange: PropTypes.func.isRequired,
  onTaskClick: PropTypes.func.isRequired,
  onListReorder: PropTypes.func.isRequired,
  onTaskReorder: PropTypes.func.isRequired,
  onDeleteList: PropTypes.func.isRequired,
  onMenuToggle: PropTypes.func.isRequired
};

export default GlobalTasks;
