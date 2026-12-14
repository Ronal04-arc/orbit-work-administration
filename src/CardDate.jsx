export function CardDate() {
    

    return (
        <>
            <div>
                <div className="card-date">
                    <div>
                        <h3>Dates</h3>
                        <i className="fa-solid fa-x"></i>
                    </div>
                    <div className="card-date__icon">
                        <i className="far fa-clock"></i>
                    </div>
                    <div>
                        <input type="date"/>
                    </div>
                    <div className="card-date__text">
                        <span>Due date</span>
                        <span>None</span>
                    </div>
                </div>
            </div>
        </>
    );
}
