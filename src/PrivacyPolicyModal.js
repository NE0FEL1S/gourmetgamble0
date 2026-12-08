import React from 'react';
import Modal from 'react-modal';
import Icon from './Icon';
import './AboutUsModal.css';

const PrivacyPolicyModal = ({ showModal, setShowModal }) => {
    const closeModal = () => {
        setShowModal(false);
    };

    return (
        <Modal
            isOpen={showModal}
            onRequestClose={closeModal}
            contentLabel="Privacy policy"
            className="gg-modal info-modal"
            overlayClassName="gg-overlay"
            data={{ cy: 'privacy-policy-modal' }}
        >
                        <button type="button" className="icon-btn gg-modal-close" onClick={closeModal} aria-label="Close">
                            <Icon name="x" />
                        </button>
                        <h2 className="gg-modal-title">Privacy policy</h2>
                        <div className="policy-body">
                            <p className="policy-date">Effective Date: July 24, 2024</p>

                            <h3>Introduction</h3>
                            <p>
                                Welcome to Gourmet Gamble! We are a team of students from Cebu Institute of Technology University,
                                currently located in Cebu City, Philippines. As part of our MSAD (Modern Systems Analysis and Design) / CPE340 class,
                                we have created this website to explore React, Firebase, and web development. This Privacy Policy outlines how we collect,
                                use, and protect your personal information when you interact with our website. By using our website, you agree to the terms
                                of this Privacy Policy.
                            </p>

                            <h3>Information Collection</h3>
                            <ol>
                                <li>
                                    <b>Personal Information During Registration: </b>We collect the following personal information when you register on our website:
                                    <ul>
                                        <li>Email address</li>
                                        <li>Password</li>
                                        <li>Name</li>
                                        <li>Culinary experience</li>
                                    </ul>
                                </li>
                                <li>
                                    <b>Recipe Uploads: </b>When you upload a recipe, we collect the following details:
                                    <ul>
                                        <li>Name of the dish</li>
                                        <li>Origin of the dish</li>
                                        <li>Name of the user</li>
                                        <li>Photo of the dish</li>
                                        <li>Video related to the recipe</li>
                                        <li>Recipe details</li>
                                        <li>Recipe steps</li>
                                        <li>Selected ingredients</li>
                                    </ul>
                                </li>
                                <li><b>Usage Information: </b>We do not collect browsing behavior, IP addresses, or device information. However, please note that Firebase and Vercel may track data and traffic on our website.</li>
                            </ol>

                            <h3>Information Usage</h3>
                            <p>We use the information we collect to:</p>
                            <ul>
                                <li>Enable user login and authentication</li>
                                <li>Personalize user experiences</li>
                                <li>Improve our services</li>
                                <li>Provide reference for future changes</li>
                            </ul>

                            <h3>Data Sharing and Security</h3>
                            <ol>
                                <li><b>Data Sharing: </b>We do not share the collected personal information with any third parties.</li>
                                <li><b>Data Security: </b>We ensure the security of the collected data by using the data protection systems implemented by Firestore.</li>
                            </ol>

                            <h3>User Rights and Choices</h3>
                            <ol>
                                <li><b>Updating Personal Information: </b>Users have the ability to update their personal information. If users wish to delete their data, they can contact us via the provided email addresses or social media links available on the Contact Us tab.</li>
                                <li><b>Contacting Us: </b>If you have any questions or concerns about your privacy, please visit the Contact Us tab where our social media links, email addresses, and phone numbers are provided.</li>
                            </ol>

                            <h3>Cookies and Tracking Technologies</h3>
                            <p>We use cookies to store data and enhance the user experience on our website. We do not use tracking technologies.</p>

                            <h3>Conclusion</h3>
                            <p>
                                Thank you for using Gourmet Gamble. We are committed to protecting your privacy and ensuring a safe user experience. If you have any questions or need further assistance, please feel free to reach out to us through the Contact Us tab.
                            </p>
                        </div>
        </Modal>
    );
};

export default PrivacyPolicyModal;
