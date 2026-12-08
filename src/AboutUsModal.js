import React from 'react';
import Modal from 'react-modal';
import Icon from './Icon';
import khentPhoto from './MemberPhotos/Khent.jpg';
import elaishaPhoto from './MemberPhotos/Elaisha.jpg';
import arbienPhoto from './MemberPhotos/Arbien.jpg';
import keithPhoto from './MemberPhotos/Keith.jpg';
import './AboutUsModal.css';

const TEAM = [
  { name: 'Khent Lloyd', photo: khentPhoto, instagram: 'https://www.instagram.com/khentlloyddx/' },
  { name: 'Elaisha Mae', photo: elaishaPhoto, instagram: 'https://www.instagram.com/sxnzelsh/' },
  { name: 'Arbien (John)', photo: arbienPhoto, instagram: 'https://www.instagram.com/neofelis_07/' },
  { name: 'Keith Harvey', photo: keithPhoto, instagram: 'https://www.instagram.com/eclipse._.k/' },
];

const AboutUsModal = ({ showModal, setShowModal }) => {
  const close = () => setShowModal(false);

  return (
    <Modal
      isOpen={showModal}
      onRequestClose={close}
      contentLabel="About us"
      className="gg-modal info-modal"
      overlayClassName="gg-overlay"
      data={{ cy: 'about-us-modal' }}
    >
      <button type="button" className="icon-btn gg-modal-close" onClick={close} aria-label="Close">
        <Icon name="x" />
      </button>
      <h2 className="gg-modal-title">About us</h2>
      <div className="info-body">
        <p>
          Welcome to our Parlay community! We are dedicated to bringing together food enthusiasts
          from all walks of life. Our mission is to create a platform where you can share, discover,
          and enjoy recipes from around the world, encouraging exploration and gambling on big gourmet victories.
        </p>

        <h3>Our story</h3>
        <p>
          Founded in 2024, our platform was born out of a passion for cooking and
          the desire to make it easier for people to find and share recipes. We believe that
          food has the power to bring people together, and we wanted to create a space where
          that could happen.
        </p>

        <h3>Our team</h3>
        <p>
          We are a diverse group of food lovers, tech enthusiasts, and community builders.
          Our team is committed to providing you with the best user experience possible. We
          work hard to ensure that our platform is user-friendly, reliable, and fun to use.
        </p>
        <ul className="team-grid">
          {TEAM.map((member) => (
            <li key={member.name}>
              <a href={member.instagram} target="_blank" rel="noopener noreferrer" className="team-member">
                <img src={member.photo} alt="" />
                <span className="team-name">{member.name}</span>
                <span className="team-link"><Icon name="instagram" size={14} /> Instagram</span>
              </a>
            </li>
          ))}
        </ul>

        <h3>Join us</h3>
        <p>
          We invite you to join our community and start sharing your favorite recipes.
          Whether you are a seasoned chef or just starting out, there is a place for you here.
          Connect with other food enthusiasts, explore new cuisines, and enhance your cooking skills.
        </p>

        <h3>Contact us</h3>
        <p>
          If you have any questions, feedback, or suggestions, we would love to hear from you.
          Feel free to reach out to us at <a href="mailto:Parlay@gmail.com">Parlay@gmail.com</a>.
        </p>
        <p>Thank you for being a part of our Parlay community. Happy cooking!</p>
      </div>
    </Modal>
  );
};

export default AboutUsModal;
