import './ContainerTask.css';
import PropTypes from 'prop-types';

export function CardTask({ cardName, onClick , cardColor}) {

    return (
        <button type="button" className='btn card-task-button' onClick={onClick} style={{ border: `2px solid ${cardColor}` }}>
            {cardName}
        </button>
    );
}

CardTask.propTypes = {
    cardName: PropTypes.string.isRequired,
    onClick: PropTypes.func,
    cardColor: PropTypes.string
};

export default CardTask;
