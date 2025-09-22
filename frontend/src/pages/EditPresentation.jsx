//Slide detailed content editing interface
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import styled from 'styled-components';
import { useState, useEffect } from 'react';
import { Light as SyntaxHighlighter } from 'react-syntax-highlighter';
import { docco } from 'react-syntax-highlighter/dist/esm/styles/hljs';
import python from 'react-syntax-highlighter/dist/esm/languages/hljs/python';
import javascript from 'react-syntax-highlighter/dist/esm/languages/hljs/javascript';
import cpp from 'react-syntax-highlighter/dist/esm/languages/hljs/cpp';

SyntaxHighlighter.registerLanguage('python', python);
SyntaxHighlighter.registerLanguage('javascript', javascript);
SyntaxHighlighter.registerLanguage('c', cpp);

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2rem;
  background-color: #f0f0f0;
  height: 100vh;
`;

const Header = styled.div`
  display: flex;
  width: 100%;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 1rem;
  border-bottom: 1px solid #ccc;
`;

const SlideContainer = styled.div`
  display: flex;
  width: 100%;
  flex: 1;
  margin-top: 2rem;
`;

const LeftPanel = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1rem;
  border-right: 1px solid #ccc;
`;

const RightPanel = styled.div`
  flex: 9;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 1rem;
  position: relative;
`;

const Title = styled.h3`
  font-size: 1.5rem;
  font-weight: bold;
  color: #333;
  margin-bottom: 1rem;
`;

const Button = styled.button`
  font-size: 1rem;
  padding: 0.6rem 1.2rem;
  margin: 1rem;
  background-color: ${(props) => props.color || 'green'};
  color: white;
  border: none;
  border-radius: 0.5rem;
  cursor: pointer;
  margin-bottom: 1rem;

  &:hover {
    background-color: ${(props) => props.$hoverColor || '#45a049'};
  }
`;

const LeftArrowButton = styled(Button)`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  padding: 0.5rem 1rem;
  font-size: 1.2rem;  
  left: 1rem;
`;

const RightArrowButton = styled(Button)`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  padding: 0.5rem 1rem;
  font-size: 1.2rem;
  right: 1rem;
`;

const EmptySlideBox = styled.div`
  width: 80%;
  height: 80%;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: white;
  border: 1px solid #ccc;
`;

const SlideNumber = styled.div`
  position: absolute;
  bottom: 1rem;
  left: 1rem;
  width: 3rem;
  height: 3rem;
  max-width: 50px;
  max-height: 50px;
  font-size: 1em;
  color: black;
  display: flex;
  align-items: center;
  justify-content: center;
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
  display: flex;
  flex-direction: column;
  background-color: white;
  padding: 2rem;
  border-radius: 0.5rem;
  text-align: center;
  gap: 0.5rem;

  h3 {
    font-size: 3rem;
    margin: 0 0 1rem 0;
  }

  label {
    font-size: 1.5rem;
    margin: 0.5rem 0 0 0;
  }

  input {
    font-size: 1rem;
    font-weight: 300;
    padding: 0.5rem;
  }
`;

const ButtonContainer = styled.div`
  display: flex;
  flex-direction: row;
  gap: 1rem;
  justify-content: center;
  margin-top: 0.5rem;
`;

const PictContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2rem;
`;

//Text Box
const TextBox = styled.div`
  position: absolute;
  top: ${({ y }) => y}%;
  left: ${({ x }) => x}%;
  width: ${({ size }) => size.width}%;
  height: ${({ size }) => size.height}%;
  font-size: ${({ fontSize }) => fontSize}em;
  color: ${({ color }) => color};
  border: 1px solid grey;
  padding: 0.5rem;
  overflow: hidden;
  text-align: left;
  white-space: break-word;
  font-family: ${({ fontFamily }) => `"${fontFamily}"`};
  box-sizing: border-box;
`;

//Image Box
const ImageBlock = styled.img`
  position: absolute;
  top: ${({ y }) => y}%;
  left: ${({ x }) => x}%;
  width: ${({ size }) => size.width}%;
  height: ${({ size }) => size.height}%;
  object-fit: contain;
  border: 1px solid grey;
`;

//Video Box
const VideoBox = styled.div`
  position: absolute;
  top: ${({ y }) => y}%;
  left: ${({ x }) => x}%;
  width: ${({ size }) => size.width}%;
  height: ${({ size }) => size.height}%;
  border: 5px solid grey;
  overflow: hidden;
  cursor: pointer;
`;

//Code Box
const CodeBox = styled.div`
  position: absolute;
  top: ${({ y }) => y}%;
  left: ${({ x }) => x}%;
  width: ${({ size }) => size.width}%;
  height: ${({ size }) => size.height}%;
  overflow: auto;
  box-sizing: border-box;
  font-size: ${({ fontSize }) => fontSize}em;
  border: 1px solid grey;
  padding: 0.5rem;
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

const EditPresentation = () => {
  const navigate = useNavigate();
  const { id, pageNumber } = useParams();
  const [presentation, setPresentation] = useState(null);
  const [presentations, setPresentations] = useState([]);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showEditTitleModal, setShowEditTitleModal] = useState(false);
  const [showEditThumbnailModal, setShowEditThumbnailModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newThumbnail, setNewThumbnail] = useState(null);
  const [message, setMessage] = useState({ content: '', type: '' });
  const [currentSlideIndex, setCurrentSlideIndex] = useState(parseInt(pageNumber) - 1 || 0);
  const [textWidth, setTextWidth] = useState('');
  const [textHeight, setTextHeight] = useState('');
  const [textContent, setTextContent] = useState('');
  const [textFontSize, setTextFontSize] = useState('');
  const [textColor, setTextColor] = useState('');
  const [showAddTextBoxModal, setShowAddTextBoxModal] = useState(false);
  const [textBlocks, setTextBlocks] = useState([]);
  const [selectedFontFamily, setSelectedFontFamily] = useState("Arial");
  const [globalFontFamily, setGlobalFontFamily] = useState("Arial");
  const [editingTextBox, setEditingTextBox] = useState(null);
  const [showEditTextBoxModal, setShowEditTextBoxModal] = useState(false);
  const [showAddImageModal, setShowAddImageModal] = useState(false);
  const [imageBlocks, setImageBlocks] = useState([]);
  const [editingImage, setEditingImage] = useState(null);
  const [showEditImageModal, setShowEditImageModal] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [imageWidth, setImageWidth] = useState('');
  const [imageHeight, setImageHeight] = useState('');
  const [imageAlt, setImageAlt] = useState('');
  const [showAddVideoModal, setShowAddVideoModal] = useState(false);
  const [videoUrl, setVideoUrl] = useState('');
  const [videoSize, setVideoSize] = useState({ width: '', height: '' });
  const [autoplay, setAutoplay] = useState(false);
  const [videoBlocks, setVideoBlocks] = useState([]);
  const [editingVideo, setEditingVideo] = useState(null);
  const [showEditVideoModal, setShowEditVideoModal] = useState(false);
  const [showAddCodeBlockModal, setShowAddCodeBlockModal] = useState(false);
  const [showEditCodeBlockModal, setShowEditCodeBlockModal] = useState(false);
  const [codeLanguage, setCodeLanguage] = useState('python');
  const [codeContent, setCodeContent] = useState('');
  const [codeSize, setCodeSize] = useState({ width: '', height: '' });
  const [codeFontSize, setCodeFontSize] = useState(1);
  const [codeBlocks, setCodeBlocks] = useState([]);
  const [editingCodeBlock, setEditingCodeBlock] = useState(null);
  const [showBackgroundPickerModal, setShowBackgroundPickerModal] = useState(false);
  const [backgroundType, setBackgroundType] = useState("solid");
  const [backgroundColor, setBackgroundColor] = useState("#ffffff");
  const [gradientColors, setGradientColors] = useState(["#ff0000", "#0000ff"]);
  const [gradientDirection, setGradientDirection] = useState("to right");
  const [backgroundImage, setBackgroundImage] = useState("");

  //Load current slide
  useEffect(() => {
    const loadPresentation = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`http://localhost:5005/store`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (response.status === 200) {
          const storeData = response.data.store;
          setPresentations(storeData);
          const selectedPresentation = storeData.find((p) => p.id === parseInt(id));
          setPresentation(selectedPresentation);
          setNewTitle(selectedPresentation.name);
        }
      } catch (_error) {
        setMessage({ content: 'Failed to load presentation.' });
      }
    };

    loadPresentation();
  }, [id]);

  //Use the keyboard to control slide forward and backward
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (presentation) {
        if (e.key === 'ArrowLeft') navigateSlide('prev');
        if (e.key === 'ArrowRight') navigateSlide('next');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentSlideIndex, presentation]);

  //update the URL to reflect the page number of the slide currently being edited by the user
  useEffect(() => {
    if (presentation) {
      navigate(`/edit/${id}/${currentSlideIndex + 1}`, { replace: true });
    }
  }, [currentSlideIndex, id, navigate, presentation]);

  //Navigate forward or backward through the slides
  const navigateSlide = (direction) => {
    if (!presentation) return;
    if (direction === 'next' && currentSlideIndex < presentation.slides.length - 1) {
      setCurrentSlideIndex((prevIndex) => prevIndex + 1);
    } else if (direction === 'prev' && currentSlideIndex > 0) {
      setCurrentSlideIndex((prevIndex) => prevIndex - 1);
    }
  };

  //Create a new blank slide
  const createNewSlide = () => {
    const updatedSlides = [...presentation.slides, {}];
    const updatedPresentation = { ...presentation, slides: updatedSlides };
    updatePresentation(updatedPresentation);
    setCurrentSlideIndex(updatedSlides.length - 1);
  };

  //Delete the current slide
  const deleteCurrentSlide = () => {
    if (presentation.slides.length === 1) {
      setMessage({ content: 'This is the last slide, please delete the presentation.' });
      return;
    }
    const updatedSlides = presentation.slides.filter((_, index) => index !== currentSlideIndex);
    const updatedPresentation = { ...presentation, slides: updatedSlides };
    const newIndex = currentSlideIndex > 0 ? currentSlideIndex - 1 : 0;
    setCurrentSlideIndex(newIndex);
    updatePresentation(updatedPresentation);
  };

  //Add a new text box to the current slide
  const addTextBox = (textProperties) => {
    const updatedSlides = [...presentation.slides];
    const newTextBox = { ...textProperties, x: 0, y: 0 };

    if (!updatedSlides[currentSlideIndex].textBlocks) {
      updatedSlides[currentSlideIndex].textBlocks = [];
    }
    updatedSlides[currentSlideIndex].textBlocks.push(newTextBox);

    const updatedPresentation = { ...presentation, slides: updatedSlides };

    setPresentation(updatedPresentation);
    setTextBlocks([...textBlocks, newTextBox]);
    setShowAddTextBoxModal(false);

    updatePresentation(updatedPresentation);
  };

  //Double-click the text box to trigger editing
  const handleDoubleClick = (textBlock, index) => {
    setEditingTextBox({ ...textBlock, index });
    setShowEditTextBoxModal(true);
  };

  //Apply the text box to the slide
  const saveTextBoxChanges = () => {
    const updatedSlides = presentation.slides.map((slide) => {
      const updatedTextBlocks = slide.textBlocks?.map((textBlock) => ({
        ...textBlock,
        fontFamily: editingTextBox.fontFamily || globalFontFamily,
        fontSize: editingTextBox.fontSize,
        color: editingTextBox.color,
        content: textBlock.content,
      })) || [];
      return { ...slide, textBlocks: updatedTextBlocks };
    });

    const updatedPresentation = { ...presentation, slides: updatedSlides };
    setPresentation(updatedPresentation);
    setShowEditTextBoxModal(false);
    updatePresentation(updatedPresentation);
  };

  //Add an image block to the current slide
  const addImageBlock = (imageProperties) => {
    const updatedSlides = [...presentation.slides];
    const newImageBlock = { ...imageProperties, x: 0, y: 0 };

    if (!updatedSlides[currentSlideIndex].imageBlocks) {
      updatedSlides[currentSlideIndex].imageBlocks = [];
    }
    updatedSlides[currentSlideIndex].imageBlocks.push(newImageBlock);

    const updatedPresentation = { ...presentation, slides: updatedSlides };

    setPresentation(updatedPresentation);
    setImageBlocks([...imageBlocks, newImageBlock]);
    setShowAddImageModal(false);

    updatePresentation(updatedPresentation);
  };

  //Double-click the image block to trigger editing.
  const handleDoubleClickImage = (imageBlock, index) => {
    setEditingImage({ ...imageBlock, index });
    setShowEditImageModal(true);
  };

  //Apply the image block to the slide.
  const saveImageChanges = () => {
    const updatedSlides = [...presentation.slides];
    updatedSlides[currentSlideIndex].imageBlocks[editingImage.index] = {
      ...editingImage,
      index: undefined,
    };

    const updatedPresentation = { ...presentation, slides: updatedSlides };
    setPresentation(updatedPresentation);
    setShowEditImageModal(false);
    updatePresentation(updatedPresentation);
  };

  //Upload the image when creating the image block
  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageUrl(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  //Upload the image when editing the image block
  const handleEditImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditingImage((prevImage) => ({
          ...prevImage,
          url: reader.result,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  //Add a video block to the current slide
  const addVideoBlock = (videoProperties) => {
    const updatedSlides = [...presentation.slides];
    const newVideoBlock = { ...videoProperties, x: 0, y: 0 };

    if (!updatedSlides[currentSlideIndex].videoBlocks) {
      updatedSlides[currentSlideIndex].videoBlocks = [];
    }
    updatedSlides[currentSlideIndex].videoBlocks.push(newVideoBlock);

    const updatedPresentation = { ...presentation, slides: updatedSlides };
    setPresentation(updatedPresentation);
    setVideoBlocks([...videoBlocks, newVideoBlock]);
    setShowAddVideoModal(false);
    updatePresentation(updatedPresentation);
  };

  //Double-click the video box to trigger editing
  const handleDoubleClickVideo = (videoBlock, index) => {
    setEditingVideo({ ...videoBlock, index });
    setShowEditVideoModal(true);
  };

  //Apply the video box to the slide.
  const saveVideoChanges = () => {
    const updatedSlides = [...presentation.slides];
    updatedSlides[currentSlideIndex].videoBlocks[editingVideo.index] = {
      ...editingVideo,
      index: undefined,
    };

    const updatedPresentation = { ...presentation, slides: updatedSlides };
    setPresentation(updatedPresentation);
    setShowEditVideoModal(false);
    updatePresentation(updatedPresentation);
  };

  //Convert a regular YouTube URL into an embeddable URL
  const convertToEmbedUrl = (url, autoplay) => {
    const videoId = url.includes('youtu.be')
      ? url.split('youtu.be/')[1].split('?')[0]
      : url.includes('watch?v=') ? url.split('watch?v=')[1].split('&')[0] : '';
    return `https://www.youtube.com/embed/${videoId}${autoplay ? '?autoplay=1' : ''}`;
  };

  //Reset all input fields when creating a new code block
  const resetCodeBlockState = () => {
    setCodeLanguage('python');
    setCodeContent('');
    setCodeSize({ width: '', height: '' });
    setCodeFontSize(1);
  };

  const openAddCodeBlockModal = () => {
    resetCodeBlockState();
    setShowAddCodeBlockModal(true);
  };

  //Add a code block to the current slide
  const addCodeBlock = () => {
    const newCodeBlock = {
      language: codeLanguage,
      content: codeContent,
      size: codeSize,
      fontSize: codeFontSize,
      x: 0,
      y: 0,
    };

    const updatedSlides = [...presentation.slides];
    if (!updatedSlides[currentSlideIndex].codeBlocks) {
      updatedSlides[currentSlideIndex].codeBlocks = [];
    }
    updatedSlides[currentSlideIndex].codeBlocks.push(newCodeBlock);

    const updatedPresentation = { ...presentation, slides: updatedSlides };
    setPresentation(updatedPresentation);
    setCodeBlocks([...codeBlocks, newCodeBlock]);

    setShowAddCodeBlockModal(false);
    updatePresentation(updatedPresentation);
  };

  //Double-click the code block to trigger editing
  const handleDoubleClickCodeBlock = (codeBlock, index) => {
    setEditingCodeBlock({ ...codeBlock, index });
    setShowEditCodeBlockModal(true);
  };

  //Apply the code block to the slide.
  const saveCodeBlockChanges = () => {
    const updatedSlides = [...presentation.slides];
    updatedSlides[currentSlideIndex].codeBlocks[editingCodeBlock.index] = {
      ...editingCodeBlock,
      index: undefined,
    };

    const updatedPresentation = { ...presentation, slides: updatedSlides };
    setPresentation(updatedPresentation);
    setShowEditCodeBlockModal(false);
    updatePresentation(updatedPresentation);
  };

  //Update the current presentation data on the backend while simultaneously refreshing the display on the frontend
  const updatePresentation = async (updatedPresentation) => {
    try {
      const token = localStorage.getItem('token');
      const updatedPresentations = presentations.map((p) =>
        p.id === updatedPresentation.id ? updatedPresentation : p
      );
      await axios.put('http://localhost:5005/store', { store: updatedPresentations }, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      setPresentation(updatedPresentation);
      setPresentations(updatedPresentations);
    } catch (_error) {
      setMessage({ content: 'Failed to update presentation.' });
    }
  };

  //Return to the dashboard
  const handleBack = () => {
    navigate('/dashboard');
  };

  //Delete this presentation
  const handleDelete = async () => {
    try {
      const token = localStorage.getItem('token');
      const updatedPresentations = presentations.filter((p) => p.id !== presentation.id);

      await axios.put('http://localhost:5005/store', { store: updatedPresentations }, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      setPresentations(updatedPresentations);
      navigate('/dashboard');
    } catch (_error) {
      setMessage({ content: 'Failed to delete presentation.' });
    }
  };

  //edit the title of the presentation
  const handleEditTitle = async () => {
    try {
      const token = localStorage.getItem('token');
      const updatedPresentation = { ...presentation, name: newTitle };
      const updatedPresentations = presentations.map((p) =>
        p.id === presentation.id ? updatedPresentation : p
      );

      await axios.put('http://localhost:5005/store', { store: updatedPresentations }, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      setPresentation(updatedPresentation);
      setPresentations(updatedPresentations);
      setShowEditTitleModal(false);
    } catch (_error) {
      setMessage({ content: 'Failed to update title.' });
    }
  };

  //update thumbnail
  const handleThumbnailChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewThumbnail(reader.result);
        setPresentation((prev) => ({
          ...prev,
          thumbnail: reader.result,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const saveNewThumbnail = async () => {
    try {
      const updatedPresentation = { ...presentation, thumbnail: newThumbnail };
      const updatedPresentations = presentations.map((p) =>
        p.id === presentation.id ? updatedPresentation : p
      );

      const token = localStorage.getItem('token');
      await axios.put('http://localhost:5005/store', { store: updatedPresentations }, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      setPresentation(updatedPresentation);
      setPresentations(updatedPresentations);
      setShowEditThumbnailModal(false);
    } catch (_error) {
      setMessage({ content: 'Failed to update thumbnail.' });
    }
  };

  //update background of the slide
  const openBackgroundPicker = () => {
    setShowBackgroundPickerModal(true);
  };

  const handleBackImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBackgroundImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const applyBackgroundSettings = () => {
    const updatedSlides = [...presentation.slides];
    updatedSlides[currentSlideIndex].background = {
      type: backgroundType,
      color: backgroundColor,
      gradientColors,
      gradientDirection,
      image: backgroundImage,
    };

    const updatedPresentation = { ...presentation, slides: updatedSlides };
    setPresentation(updatedPresentation);
    setShowBackgroundPickerModal(false);
    updatePresentation(updatedPresentation);
  };

  const handlePreview = () => {
    const previewUrl = `${window.location.origin}/preview/${id}`;
    window.open(previewUrl, "_blank");
  };

  if (!presentation) return <p>Loading...</p>;

  return (
    <Container>
      <Header>
        <Button onClick={handleBack}>Back</Button>
        <Button onClick={() => setShowDeleteModal(true)}>Delete Presentation</Button>
      </Header>

      <SlideContainer>
        <LeftPanel>
          <Button onClick={() => setShowEditTitleModal(true)}>Edit Title</Button>
          <Button onClick={() => setShowEditThumbnailModal(true)}>Update Thumbnail</Button>
          <Button onClick={createNewSlide}>Create New Slide</Button>
          <Button onClick={deleteCurrentSlide}>Delete Current Slide</Button>
          <Button onClick={() => setShowAddTextBoxModal(true)}>Add Text Box</Button>
          <Button onClick={() => setShowAddImageModal(true)}>Add Image</Button>
          <Button onClick={() => setShowAddVideoModal(true)}>Add Video</Button>
          <Button onClick={openAddCodeBlockModal}>Add Code Block</Button>
          <Button onClick={openBackgroundPicker}>Change Background</Button>
          <Button onClick={handlePreview}>Preview</Button>
        </LeftPanel>

        <RightPanel>
          <Title>{presentation.name}</Title>
          <EmptySlideBox
            style={{
              backgroundColor:
                presentation.slides[currentSlideIndex]?.background?.type === "solid"
                  ? presentation.slides[currentSlideIndex].background.color
                  : backgroundType === "gradient" || backgroundType === "image"
                    ? null
                    : "#ffffff",

              backgroundImage:
                presentation.slides[currentSlideIndex]?.background?.type === "gradient"
                  ? `linear-gradient(${presentation.slides[currentSlideIndex].background.gradientDirection}, ${presentation.slides[currentSlideIndex].background.gradientColors[0]}, ${presentation.slides[currentSlideIndex].background.gradientColors[1]})`
                  : presentation.slides[currentSlideIndex]?.background?.type === "image"
                    ? `url(${presentation.slides[currentSlideIndex].background.image})`
                    : null,

              backgroundSize: presentation.slides[currentSlideIndex]?.background?.type === "image" ? 'cover' : undefined,
              backgroundPosition: presentation.slides[currentSlideIndex]?.background?.type === "image" ? 'center' : undefined,
            }}
          >
            {/* Display the text block content of the current slide. */}
            {presentation.slides && presentation.slides.length > 0 ? (
              <>
                {presentation.slides[currentSlideIndex]?.textBlocks?.map((textBlock, index) => (
                  <TextBox
                    key={index}
                    x={textBlock.x}
                    y={textBlock.y}
                    size={textBlock.size}
                    fontSize={textBlock.fontSize}
                    color={textBlock.color}
                    onDoubleClick={() => handleDoubleClick(textBlock, index)}
                    fontFamily={textBlock.fontFamily || globalFontFamily}
                  >
                    {textBlock.content}
                  </TextBox>
                ))}
                <SlideNumber>{currentSlideIndex + 1}</SlideNumber>
              </>
            ) : (
              <p>No content available. Start editing here.</p>
            )}

            {/* Display the image block content of the current slide. */}
            {presentation.slides[currentSlideIndex]?.imageBlocks?.map((imageBlock, index) => (
              <ImageBlock
                key={index}
                src={imageBlock.url}
                alt={imageBlock.alt}
                size={imageBlock.size}
                x={imageBlock.x}
                y={imageBlock.y}
                onDoubleClick={() => handleDoubleClickImage(imageBlock, index)}
              />
            ))}

            {/* Display the video block content of the current slide. */}
            {presentation.slides[currentSlideIndex]?.videoBlocks?.map((video, index) => (
              <VideoBox
                key={index}
                x={video.x}
                y={video.y}
                size={video.size}
                onDoubleClick={() => handleDoubleClickVideo(video, index)}
              >
                <iframe
                  width="100%"
                  height="100%"
                  src={convertToEmbedUrl(video.url, video.autoplay)}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  title="Embedded YouTube Video"
                />
              </VideoBox>
            ))}

            {/* Display the code block content of the current slide. */}
            {presentation.slides[currentSlideIndex]?.codeBlocks?.map((codeBlock, index) => (
              <CodeBox
                key={index}
                y={codeBlock.y}
                x={codeBlock.x}
                size={codeBlock.size}
                fontSize={codeBlock.fontSize}
                onDoubleClick={() => handleDoubleClickCodeBlock(codeBlock, index)}
              >
                <SyntaxHighlighter
                  language={codeBlock.language}
                  style={docco}
                  wrapLines={true}
                  showLineNumbers={true}
                >
                  {codeBlock.content}
                </SyntaxHighlighter>
              </CodeBox>
            ))}
          </EmptySlideBox>
          <p>
            Slide {currentSlideIndex + 1} / {presentation.slides.length}
          </p>
          {presentation.slides.length > 1 && (
            <>
              {currentSlideIndex > 0 && (
                <LeftArrowButton
                  onClick={() => navigateSlide('prev')}
                  $hoverColor="#ddd"
                >
                  &larr;
                </LeftArrowButton>
              )}
              {currentSlideIndex < presentation.slides.length - 1 && (
                <RightArrowButton
                  onClick={() => navigateSlide('next')}
                  $hoverColor="#ddd"
                >
                  &rarr;
                </RightArrowButton>
              )}
            </>
          )}
        </RightPanel>
      </SlideContainer>

      {/* Delete the presentation module */}
      {showDeleteModal && (
        <ModalBackground>
          <ModalContent>
            <p>Are you sure?</p>
            <ButtonContainer>
              <Button onClick={handleDelete}>Yes</Button>
              <Button onClick={() => setShowDeleteModal(false)}>No</Button>
            </ButtonContainer>
          </ModalContent>
        </ModalBackground>
      )}

      {/* Edit title module */}
      {showEditTitleModal && (
        <ModalBackground>
          <ModalContent>
            <h3>Edit Title</h3>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
            />
            <ButtonContainer>
              <Button onClick={handleEditTitle}>Save</Button>
              <Button onClick={() => setShowEditTitleModal(false)}>Cancel</Button>
            </ButtonContainer>
          </ModalContent>
        </ModalBackground>
      )}

      {/* Edit thumbnail module */}
      {showEditThumbnailModal && (
        <ModalBackground>
          <ModalContent>
            <h3>Update Thumbnail</h3>
            <PictContainer>
              {presentation.thumbnail ? (
                <img src={presentation.thumbnail} alt="Current Thumbnail" width="200" />
              ) : (
                <p>No thumbnail available</p>
              )}
              <input type="file" onChange={handleThumbnailChange} accept="image/*" />
            </PictContainer>
            <ButtonContainer>
              <Button onClick={saveNewThumbnail}>Save</Button>
              <Button onClick={() => setShowEditThumbnailModal(false)}>Cancel</Button>
            </ButtonContainer>
          </ModalContent>
        </ModalBackground>
      )}

      {/* Add text box module */}
      {showAddTextBoxModal && (
        <ModalBackground>
          <ModalContent>
            <h3>Add Text Box</h3>
            <label>Width (%)</label>
            <input type="number" placeholder="Width" onChange={(e) => setTextWidth(e.target.value)} />
            <label>Height (%)</label>
            <input type="number" placeholder="Height" onChange={(e) => setTextHeight(e.target.value)} />
            <label>Text Content</label>
            <input type="text" onChange={(e) => setTextContent(e.target.value)} />
            <label>Font Size (em)</label>
            <input type="number" step="0.1" onChange={(e) => setTextFontSize(e.target.value)} />
            <label>Color (HEX)</label>
            <input type="text" onChange={(e) => setTextColor(e.target.value)} />
            <label>Font Family</label>
            <select onChange={(e) => setSelectedFontFamily(e.target.value)}>
              <option value="Arial">Arial</option>
              <option value="Georgia">Georgia</option>
              <option value="Garamond">Garamond</option>
              <option value="Palatino">Palatino</option>
              <option value="Times New Roman">Times New Roman</option>
            </select>
            <ButtonContainer>
              <Button onClick={() => addTextBox({
                size: { width: textWidth, height: textHeight },
                content: textContent,
                fontSize: textFontSize,
                color: textColor,
                fontFamily: selectedFontFamily,
              })}>Add</Button>
              <Button onClick={() => setShowAddTextBoxModal(false)}>Cancel</Button>
            </ButtonContainer>
          </ModalContent>
        </ModalBackground>
      )}

      {/* Edit text box module */}
      {showEditTextBoxModal && editingTextBox && (
        <ModalBackground>
          <ModalContent>
            <h3>Edit Text Box</h3>
            <label>Width (%)</label>
            <input
              type="number"
              value={editingTextBox.size.width}
              onChange={(e) =>
                setEditingTextBox({
                  ...editingTextBox,
                  size: { ...editingTextBox.size, width: e.target.value },
                })
              }
            />
            <label>Height (%)</label>
            <input
              type="number"
              value={editingTextBox.size.height}
              onChange={(e) =>
                setEditingTextBox({
                  ...editingTextBox,
                  size: { ...editingTextBox.size, height: e.target.value },
                })
              }
            />
            <label>Text Content</label>
            <input
              type="text"
              value={editingTextBox.content}
              onChange={(e) =>
                setEditingTextBox({ ...editingTextBox, content: e.target.value })
              }
            />
            <label>Font Size (em)</label>
            <input
              type="number"
              step="0.1"
              value={editingTextBox.fontSize}
              onChange={(e) =>
                setEditingTextBox({ ...editingTextBox, fontSize: e.target.value })
              }
            />
            <label>Color (HEX)</label>
            <input
              type="text"
              value={editingTextBox.color}
              onChange={(e) =>
                setEditingTextBox({ ...editingTextBox, color: e.target.value })
              }
            />
            <label>Font Family</label>
            <select
              value={editingTextBox.fontFamily || globalFontFamily}
              onChange={(e) => {
                const selectedFont = e.target.value;
                setEditingTextBox({ ...editingTextBox, fontFamily: selectedFont });
                setGlobalFontFamily(selectedFont);
              }}
            >
              <option value="Arial">Arial</option>
              <option value="Georgia">Georgia</option>
              <option value="Garamond">Garamond</option>
              <option value="Palatino">Palatino</option>
              <option value="Times New Roman">Times New Roman</option>
            </select>
            <label>Position X (%)</label>
            <input
              type="number"
              value={editingTextBox.x}
              onChange={(e) =>
                setEditingTextBox({ ...editingTextBox, x: e.target.value })
              }
            />
            <label>Position Y (%)</label>
            <input
              type="number"
              value={editingTextBox.y}
              onChange={(e) =>
                setEditingTextBox({ ...editingTextBox, y: e.target.value })
              }
            />
            <ButtonContainer>
              <Button onClick={saveTextBoxChanges}>Save</Button>
              <Button onClick={() => setShowEditTextBoxModal(false)}>Cancel</Button>
            </ButtonContainer>
          </ModalContent>
        </ModalBackground>
      )}

      {/* Add image block module */}
      {showAddImageModal && (
        <ModalBackground>
          <ModalContent>
            <h3>Add Image</h3>
            <label>Width (%)</label>
            <input
              type="number"
              placeholder="Width"
              onChange={(e) => setImageWidth(e.target.value)}
            />
            <label>Height (%)</label>
            <input
              type="number"
              placeholder="Height"
              onChange={(e) => setImageHeight(e.target.value)}
            />
            <label>Image URL or Upload</label>
            <input
              type="text"
              placeholder="Image URL"
              onChange={(e) => setImageUrl(e.target.value)}
            />
            <input type="file" accept="image/*" onChange={handleImageUpload} />
            <label>Alt Text</label>
            <input
              type="text"
              placeholder="Description"
              onChange={(e) => setImageAlt(e.target.value)}
            />
            <ButtonContainer>
              <Button onClick={() => addImageBlock({
                url: imageUrl,
                size: { width: imageWidth, height: imageHeight },
                alt: imageAlt,
              })}>Add</Button>
              <Button onClick={() => setShowAddImageModal(false)}>Cancel</Button>
            </ButtonContainer>
          </ModalContent>
        </ModalBackground>
      )}

      {/* Edit image block module */}
      {showEditImageModal && editingImage && (
        <ModalBackground>
          <ModalContent>
            <h3>Edit Image</h3>
            <label>Width (%)</label>
            <input
              type="number"
              value={editingImage.size.width}
              onChange={(e) =>
                setEditingImage({
                  ...editingImage,
                  size: { ...editingImage.size, width: e.target.value },
                })
              }
            />
            <label>Height (%)</label>
            <input
              type="number"
              value={editingImage.size.height}
              onChange={(e) =>
                setEditingImage({
                  ...editingImage,
                  size: { ...editingImage.size, height: e.target.value },
                })
              }
            />
            <label>update Image URL or Reupload</label>
            <input
              type="text"
              value={editingImage.url}
              onChange={(e) => setEditingImage({ ...editingImage, url: e.target.value })}
            />
            <input type="file" accept="image/*" onChange={handleEditImageUpload} />
            <label>Alt Text</label>
            <input
              type="text"
              value={editingImage.alt}
              onChange={(e) => setEditingImage({ ...editingImage, alt: e.target.value })}
            />
            <label>Position X (%)</label>
            <input
              type="number"
              value={editingImage.x}
              onChange={(e) =>
                setEditingImage({ ...editingImage, x: e.target.value })
              }
            />
            <label>Position Y (%)</label>
            <input
              type="number"
              value={editingImage.y}
              onChange={(e) =>
                setEditingImage({ ...editingImage, y: e.target.value })
              }
            />
            <ButtonContainer>
              <Button onClick={saveImageChanges}>Save</Button>
              <Button onClick={() => setShowEditImageModal(false)}>Cancel</Button>
            </ButtonContainer>
          </ModalContent>
        </ModalBackground>
      )}

      {/* Add video box module */}
      {showAddVideoModal && (
        <ModalBackground>
          <ModalContent>
            <h3>Add Video</h3>
            <label>Width (%)</label>
            <input
              type="number"
              placeholder="Width"
              onChange={(e) => setVideoSize({ ...videoSize, width: e.target.value })}
            />
            <label>Height (%)</label>
            <input
              type="number"
              placeholder="Height"
              onChange={(e) => setVideoSize({ ...videoSize, height: e.target.value })}
            />
            <label>Video URL</label>
            <input
              type="text"
              placeholder="Enter YouTube URL"
              onChange={(e) => setVideoUrl(e.target.value)}
            />
            <label>Autoplay</label>
            <input
              type="checkbox"
              checked={autoplay}
              onChange={(e) => setAutoplay(e.target.checked)}
            />
            <ButtonContainer>
              <Button
                onClick={() => addVideoBlock({
                  url: videoUrl,
                  size: videoSize,
                  autoplay: autoplay,
                })}
              >
                Add Video
              </Button>
              <Button onClick={() => setShowAddVideoModal(false)}>Cancel</Button>
            </ButtonContainer>
          </ModalContent>
        </ModalBackground>
      )}

      {/* Edit video box module */}
      {showEditVideoModal && (
        <ModalBackground>
          <ModalContent>
            <h3>Edit Video</h3>
            <label>Size (Width % / Height %)</label>
            <input
              type="number"
              placeholder="Width"
              value={editingVideo.size.width}
              onChange={(e) =>
                setEditingVideo((prev) => ({
                  ...prev,
                  size: { ...prev.size, width: e.target.value },
                }))
              }
            />
            <input
              type="number"
              placeholder="Height"
              value={editingVideo.size.height}
              onChange={(e) =>
                setEditingVideo((prev) => ({
                  ...prev,
                  size: { ...prev.size, height: e.target.value },
                }))
              }
            />
            <label>Video URL</label>
            <input
              type="text"
              placeholder="Enter YouTube URL"
              value={editingVideo.url}
              onChange={(e) =>
                setEditingVideo((prev) => ({
                  ...prev,
                  url: e.target.value,
                }))
              }
            />
            <label>Autoplay</label>
            <input
              type="checkbox"
              checked={editingVideo.autoplay}
              onChange={(e) =>
                setEditingVideo((prev) => ({
                  ...prev,
                  autoplay: e.target.checked,
                }))
              }
            />
            <label>Position X (%)</label>
            <input
              type="number"
              value={editingVideo.x}
              onChange={(e) =>
                setEditingVideo((prev) => ({
                  ...prev,
                  x: e.target.value,
                }))
              }
            />
            <label>Position Y (%)</label>
            <input
              type="number"
              value={editingVideo.y}
              onChange={(e) =>
                setEditingVideo((prev) => ({
                  ...prev,
                  y: e.target.value,
                }))
              }
            />
            <ButtonContainer>
              <Button onClick={saveVideoChanges}>Save Changes</Button>
              <Button onClick={() => setShowEditVideoModal(false)}>Cancel</Button>
            </ButtonContainer>
          </ModalContent>
        </ModalBackground>
      )}

      {/* Add code block module */}
      {showAddCodeBlockModal && (
        <ModalBackground>
          <ModalContent>
            <h3>Add Code Block</h3>
            <label>Language</label>
            <select
              value={codeLanguage}
              onChange={(e) => setCodeLanguage(e.target.value)}
            >
              <option value="python">Python</option>
              <option value="javascript">JavaScript</option>
              <option value="c">C</option>
            </select>
            <label>Width (%)</label>
            <input
              type="number"
              placeholder="Width"
              onChange={(e) => setCodeSize({ ...codeSize, width: e.target.value })}
              value={codeSize.width}
            />
            <label>Height (%)</label>
            <input
              type="number"
              placeholder="Height"
              onChange={(e) => setCodeSize({ ...codeSize, height: e.target.value })}
              value={codeSize.height}
            />
            <label>Code Content</label>
            <textarea
              placeholder="Enter code here"
              value={codeContent}
              onChange={(e) => setCodeContent(e.target.value)}
              rows="5"
            />
            <label>Font Size (em)</label>
            <input
              type="number"
              step="0.1"
              placeholder="Font Size"
              onChange={(e) => setCodeFontSize(e.target.value)}
              value={codeFontSize}
            />
            <ButtonContainer>
              <Button onClick={addCodeBlock}>
                Add Code Block
              </Button>
              <Button onClick={() => setShowAddCodeBlockModal(false)}>Cancel</Button>
            </ButtonContainer>
          </ModalContent>
        </ModalBackground>
      )}

      {/* Edit code block module */}
      {showEditCodeBlockModal && editingCodeBlock && (
        <ModalBackground>
          <ModalContent>
            <h3>Edit Code Block</h3>
            <label>Language</label>
            <select
              value={editingCodeBlock.language}
              onChange={(e) => setEditingCodeBlock({ ...editingCodeBlock, language: e.target.value })}
            >
              <option value="python">Python</option>
              <option value="javascript">JavaScript</option>
              <option value="c">C</option>
            </select>
            <label>Width (%)</label>
            <input
              type="number"
              value={editingCodeBlock.size.width}
              onChange={(e) =>
                setEditingCodeBlock({
                  ...editingCodeBlock,
                  size: { ...editingCodeBlock.size, width: e.target.value },
                })
              }
            />
            <label>Height (%)</label>
            <input
              type="number"
              value={editingCodeBlock.size.height}
              onChange={(e) =>
                setEditingCodeBlock({
                  ...editingCodeBlock,
                  size: { ...editingCodeBlock.size, height: e.target.value },
                })
              }
            />
            <label>Code Content</label>
            <textarea
              value={editingCodeBlock.content}
              onChange={(e) =>
                setEditingCodeBlock({ ...editingCodeBlock, content: e.target.value })
              }
              rows="5"
            />
            <label>Font Size (em)</label>
            <input
              type="number"
              step="0.1"
              value={editingCodeBlock.fontSize}
              onChange={(e) =>
                setEditingCodeBlock({ ...editingCodeBlock, fontSize: e.target.value })
              }
            />
            <label>Position X (%)</label>
            <input
              type="number"
              value={editingCodeBlock.x}
              onChange={(e) =>
                setEditingCodeBlock({ ...editingCodeBlock, x: e.target.value })
              }
            />
            <label>Position Y (%)</label>
            <input
              type="number"
              value={editingCodeBlock.y}
              onChange={(e) =>
                setEditingCodeBlock({ ...editingCodeBlock, y: e.target.value })
              }
            />
            <ButtonContainer>
              <Button onClick={saveCodeBlockChanges}>Save Changes</Button>
              <Button onClick={() => setShowEditCodeBlockModal(false)}>Cancel</Button>
            </ButtonContainer>
          </ModalContent>
        </ModalBackground>
      )}

      {/* update background module */}
      {showBackgroundPickerModal && (
        <ModalBackground>
          <ModalContent>
            <h3>Theme and background picker</h3>
            <label>Background Type</label>
            <select value={backgroundType} onChange={(e) => setBackgroundType(e.target.value)}>
              <option value="solid">Solid Colour</option>
              <option value="gradient">Gradient</option>
              <option value="image">Image</option>
            </select>

            {backgroundType === "solid" && (
              <>
                <label>Background Colour</label>
                <input
                  type="color"
                  value={backgroundColor}
                  onChange={(e) => setBackgroundColor(e.target.value)}
                />
              </>
            )}

            {backgroundType === "gradient" && (
              <>
                <label>Gradient Direction</label>
                <select value={gradientDirection} onChange={(e) => setGradientDirection(e.target.value)}>
                  <option value="to right">Left to Right</option>
                  <option value="to bottom">Top to Bottom</option>
                  <option value="to left">Right to Left</option>
                  <option value="to top">Bottom to Top</option>
                </select>

                <label>Gradient Start Colour</label>
                <input
                  type="color"
                  value={gradientColors[0]}
                  onChange={(e) => setGradientColors([e.target.value, gradientColors[1]])}
                />

                <label>Gradient End Colour</label>
                <input
                  type="color"
                  value={gradientColors[1]}
                  onChange={(e) => setGradientColors([gradientColors[0], e.target.value])}
                />
              </>
            )}

            {backgroundType === "image" && (
              <>
                <label>Background Image URL</label>
                <input
                  type="text"
                  placeholder="Enter image URL"
                  value={backgroundImage}
                  onChange={(e) => setBackgroundImage(e.target.value)}
                />
                <label>Or Upload Local Image</label>
                <input type="file" accept="image/*" onChange={handleBackImageUpload} />
              </>
            )}

            <ButtonContainer>
              <Button onClick={applyBackgroundSettings}>Apply</Button>
              <Button onClick={() => setShowBackgroundPickerModal(false)}>Cancel</Button>
            </ButtonContainer>
          </ModalContent>
        </ModalBackground>
      )}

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

export default EditPresentation;