import React from 'react';
import Modal from 'react-modal';
import Icon from './Icon';
import './AboutUsModal.css';

const PEOPLE = [
  {
    name: 'Khent Lloyd A. Cases',
    role: 'Frontend Developer/Backend Developer',
    email: 'khentlloyd.cases@cit.edu',
    phone: '+639398840532',
    facebook: 'https://www.facebook.com/khentl.ac',
    instagram: 'https://www.instagram.com/khentlloyddx/',
  },
  {
    name: 'Keith Harvey P. Angel',
    role: 'Web Designer/Frontend Developer',
    email: 'keithharvey.angel@cit.edu',
    phone: '+639275767079',
    facebook: 'https://www.facebook.com/Eclipsseee',
    instagram: 'https://www.instagram.com/eclipse._.k/',
  },
  {
    name: 'Elaisha Mae M. Arias',
    role: 'UI/UX Designer',
    email: 'elaishamae.arias@cit.edu',
    phone: '+6390956765825',
    facebook: 'https://www.facebook.com/elaisha.arias',
    instagram: 'https://www.instagram.com/sxnzelsh/',
  },
  {
    name: 'Arbien M. Armenion',
    role: 'Tester/Data Manager',
    email: 'arbien.armenion@cit.edu',
    phone: '+639702561633',
    facebook: 'https://www.facebook.com/arbien.armenion.77',
    instagram: 'https://www.instagram.com/neofelis_07/',
  },
];

const ContactUsModal = ({ showModal, setShowModal }) => {
  const close = () => setShowModal(false);

  return (
    <Modal
      isOpen={showModal}
      onRequestClose={close}
      contentLabel="Contact us"
      className="gg-modal info-modal"
      overlayClassName="gg-overlay"
      data={{ cy: 'contact-us-modal' }}
    >
      <button type="button" className="icon-btn gg-modal-close" onClick={close} aria-label="Close">
        <Icon name="x" />
      </button>
      <h2 className="gg-modal-title">Contact us</h2>
      <p className="gg-modal-lede">The team behind Gourmet Gamble.</p>
      <ul className="contact-grid">
        {PEOPLE.map((person) => (
          <li key={person.email} className="contact-card">
            <h3 className="contact-name">{person.name}</h3>
            <p className="contact-role">{person.role}</p>
            <p className="contact-line">
              <Icon name="mail" size={16} />
              <a href={`mailto:${person.email}`}>{person.email}</a>
            </p>
            <p className="contact-line">{person.phone}</p>
            <div className="contact-social">
              <a href={person.facebook} target="_blank" rel="noopener noreferrer" className="icon-btn" aria-label={`${person.name} on Facebook`}>
                <Icon name="facebook" size={18} />
              </a>
              <a href={person.instagram} target="_blank" rel="noopener noreferrer" className="icon-btn" aria-label={`${person.name} on Instagram`}>
                <Icon name="instagram" size={18} />
              </a>
            </div>
          </li>
        ))}
      </ul>
    </Modal>
  );
};

export default ContactUsModal;
