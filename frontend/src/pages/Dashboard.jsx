//Dashboard interface
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import styled from 'styled-components';
import { useState, useEffect } from 'react';

const Container = styled.div`
  display: flex;
  height: 100vh;
  background-color: white;
`;

const LeftSection = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  background-color: #f0f0f0;
  padding: 2rem;
`;

const RightSection = styled.div`
  flex: 4;
  padding: 2rem;
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  justify-content: center;
  align-items: flex-start;
  overflow-y: auto;
`;

const Button = styled.button`
  font-size: 1.5rem;
  padding: 1rem 2rem;
  background-color: green;
  color: white;
  border: none;
  border-radius: 0.5rem;
  cursor: pointer;
  margin-top: 1rem;
  width: 100%;

  &:hover {
    background-color: #45a049;
  }
`;

const ModalBackground = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.3);
  display: flex;
  justify-content: center;
  align-items: center;
`;

const ModalContent = styled.div`
  background-color: white;
  padding: 2rem;
  border-radius: 0.5rem;
  text-align: center;
  width: 40%;
`;

const Input = styled.input`
  font-size: 1.5rem;
  padding: 0.5rem;
  margin-bottom: 2rem;
  width: 100%;
  border: 1px solid #ccc;
  border-radius: 0.5rem;
`;

const Card = styled.div`
  width: 30rem;
  height: 15rem;
  min-width: 100px;
  min-height: 50px
  background-color: #fff;
  border: 1px solid #ccc;
  border-radius: 0.5rem;
  padding: 1rem;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: space-between;
  cursor: pointer;
`;

const Thumbnail = styled.div`
  width: 100%;
  height: 50%;
  background-color: ${(props) => (props.$hasThumbnail ? '#fff' : '#d3d3d3')};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  color: #888;
  overflow: hidden;
`;

const StyledParagraph = styled.p`
  font-size: 1rem;
  line-height: 1.5;
  margin: 0rem;
`;

const StyledLabel = styled.label`
  font-size: 1.3rem;
  font-weight: 400;
  padding: 0.2rem;
  margin-bottom: 0.8rem;
  display: block;
`;

//display error messages in a modal
const WrongMessage = ({ content, onClose }) => {
  return (
    <ModalBackground>
      <ModalContent style={{ borderColor: 'green' }}>
        <p>{content}</p>
        <Button onClick={onClose}>Close</Button>
      </ModalContent>
    </ModalBackground>
  );
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [showModal, setShowModal] = useState(false);
  const [presentations, setPresentations] = useState([]);
  const [newPresentationName, setNewPresentationName] = useState('');
  const [newPresentationDescription, setNewPresentationDescription] = useState('');
  const [newThumbnail, setNewThumbnail] = useState(null);
  const [message, setMessage] = useState({ content: '', type: '' });

  //get the existing presentations
  useEffect(() => {
    const loadPresentations = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:5005/store', {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (response.status === 200) {
          const storeData = response.data.store;
          setPresentations(Array.isArray(storeData) ? storeData : []);
        }
      } catch (_error) {
        setMessage({ content: 'Failed to load presentations.' });
      }
    };

    loadPresentations();
  }, []);

  //handle logout
  const handleLogout = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        'http://localhost:5005/admin/auth/logout',
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 200) {
        localStorage.removeItem('token');
        navigate('/');
      }
    } catch (_err) {
      setMessage({ content: 'Logout failed. Please try again.' });
    }
  };

  //upload file for the presentation thumbnail
  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewThumbnail(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  //create a new presentation
  const CreateNewPresentation = async () => {
    if (!newPresentationName.trim()) {
      setMessage({ content: 'Please enter a valid name.' });
      return;
    }

    const newPresentation = {
      id: Date.now(),
      name: newPresentationName,
      description: newPresentationDescription,
      slides: [{}],
      thumbnail: newThumbnail,
    };

    try {
      const token = localStorage.getItem('token');
      await axios.put(
        'http://localhost:5005/store',
        { store: [...presentations, newPresentation] },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      setPresentations([...presentations, newPresentation]);
      setShowModal(false);
      setNewPresentationName('');
      setNewPresentationDescription('');
      setNewThumbnail(null);
    } catch (_error) {
      setMessage({ content: 'Failed to save presentation. Please try again.' });
    }
  };

  const handleCardClick = (id) => {
    navigate(`/edit/${id}`);
  };

  return (
    <Container>
      <LeftSection>
        <h1>Dashboard</h1>
        <Button onClick={() => setShowModal(true)}>Create new Presentation</Button>
        <Button onClick={handleLogout}>Logout</Button>
      </LeftSection>

      <RightSection>
        {presentations.length === 0 ? (
          <h2>No presentations created.</h2>
        ) : (
          presentations.map((presentation) => (
            <Card key={presentation.id} onClick={() => handleCardClick(presentation.id)}>
              <Thumbnail $hasThumbnail={!!presentation.thumbnail}>
                {presentation.thumbnail ? (
                  <img
                    src={presentation.thumbnail}
                    alt="Thumbnail"
                    style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: '0.5rem' }}
                  />
                ) : null}
              </Thumbnail>
              <h3>{presentation.name}</h3>
              {presentation.description && <StyledParagraph>{presentation.description}</StyledParagraph>}
              <StyledParagraph>Slides number: {Array.isArray(presentation.slides) ? presentation.slides.length : 0}</StyledParagraph>
            </Card>
          ))
        )}
      </RightSection>

      {/* define the modal for creating a new presentation */}
      {showModal && (
        <ModalBackground>
          <ModalContent>
            <h2>Create New Presentation</h2>
            <Input
              type="text"
              placeholder="Enter presentation name"
              value={newPresentationName}
              onChange={(e) => setNewPresentationName(e.target.value)}
            />
            <Input
              placeholder="Enter description"
              value={newPresentationDescription}
              onChange={(e) => setNewPresentationDescription(e.target.value)}
            />
            <StyledLabel htmlFor="thumbnail">Upload Thumbnail</StyledLabel>
            <Input type="file" accept="image/*" onChange={handleFileChange} />
            <Button onClick={CreateNewPresentation}>Create</Button>
            <Button onClick={() => setShowModal(false)} style={{ marginTop: '1rem' }}>Close</Button>
          </ModalContent>
        </ModalBackground>
      )}

      {/* define the modal for wrong message */}
      {message.content && (
        <WrongMessage
          content={message.content}
          type={message.type}
          onClose={() => setMessage({ content: '', type: '' })}
        />
      )}
    </Container>
  );
};

export default Dashboard;
