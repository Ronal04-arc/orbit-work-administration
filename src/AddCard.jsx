import './index.css';
import PropTypes from 'prop-types';


export function AddCard({ showAddList, newListName, onShowAddList, onAddList, onCancelAddList, onNewListNameChange, btnName }) 
{
    return (
        <>
            {!showAddList ? (
                <button className='btn btn-add-list' onClick={onShowAddList}>
                    <i className="fa-solid fa-plus"></i>Añadir {btnName === 'list' ? 'otra lista' : btnName === 'card' ? 'una tarjeta' : 'un elemento'}
                </button>
            ) : (
                <div className='container-add-list'>
                    <textarea
                        className='new-name-list'
                        placeholder={`Escribe el título de ${btnName === 'list' ? 'la lista' : btnName === 'card' ? 'la tarjeta' : 'el elemento'}...`}
                        value={newListName}
                        onChange={onNewListNameChange}
                    />
                    <div className='container-btn-add-list'>
                        <button className='btn btn-add-list-add' onClick={onAddList}>
                            Añadir
                        </button>
                        <button className='btn btn-add-list-cancel' onClick={onCancelAddList}>
                            <i className="fa-solid fa-xmark"></i>
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}

AddCard.propTypes = {
    showAddList: PropTypes.bool,
    newListName: PropTypes.string,
    onShowAddList: PropTypes.func,
    onAddList: PropTypes.func,
    onCancelAddList: PropTypes.func,
    onNewListNameChange: PropTypes.func,
    btnName: PropTypes.string,
};

export default AddCard;
