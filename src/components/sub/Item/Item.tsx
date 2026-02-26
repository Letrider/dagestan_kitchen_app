import React from 'react';
import { IonItem, IonList, IonSearchbar, IonInput, IonButton } from "@ionic/react";
import { i18n } from '../../../shared/i18n/i18n';

const Item = () => {

    return (
        <div className="list__item">
            <div className="list-container">
                <div className="list-content">
                    <div className="list__img Shashlik_FULL"></div>
                    <div className="list-content__title">
                        <div className="list__title">{i18n.kebabPistols}</div>
                        <div className="list-info">
                            <div className="list-rate">
                                <div id="rect"></div>
                                <div className="list__title__rate">{`65 ${i18n.minute}`}</div>
                            </div>
                            <div className="list-star__rate">
                                <div className="star"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 17 17" fill="none"><path d="M8.5 1C9.17631 1 9.77571 1.45305 9.9847 2.1222L11.0362 5.48881H14.4388C15.1151 5.48881 15.7145 5.94186 15.9235 6.61102C16.1325 7.28017 15.9035 8.01322 15.3564 8.42678L12.6036 10.5075L13.6551 13.8741C13.8641 14.5432 13.6351 15.2763 13.088 15.6898C12.5408 16.1034 11.7999 16.1034 11.2528 15.6898L8.5 13.6091L5.74722 15.6898C5.20007 16.1034 4.45918 16.1034 3.91203 15.6898C3.36489 15.2763 3.13594 14.5432 3.34493 13.8741L4.3964 10.5075L1.64362 8.42678C1.09647 8.01322 0.867521 7.28017 1.07651 6.61102C1.2855 5.94186 1.8849 5.48881 2.56121 5.48881H5.96383L7.0153 2.1222C7.22429 1.45305 7.82369 1 8.5 1Z" fill="#FF734A" stroke="#FFBAA6" strokeWidth="2" strokeLinejoin="round" /></svg></div>
                                <div className="list__title__rate">4.4</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Item;