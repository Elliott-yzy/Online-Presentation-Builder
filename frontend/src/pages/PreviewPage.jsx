//Presentation preview interface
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
  background-color: #f0f0f0;
  height: 100vh;
  width: 100vw;
  overflow: hidden;
`;

const SlideContainer = styled.div`
  display: flex;
  flex: 1;
  width: 100%;
  height: 100%;
  flex-direction: column;
  align-items: center;
  position: relative;
`;

const Button = styled.button`
  font-size: 1rem;
  padding: 0.6rem 1.2rem;
  background-color: ${(props) => props.color || 'green'};
  color: white;
  border: none;
  border-radius: 0.5rem;
  cursor: pointer;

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
  width: 100%;
  height: 100%;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: white;
  overflow: hidden;
`;

const SlideNumber = styled.div`
  position: absolute;
  bottom: 2rem;
  left: 2rem;
  font-size: 1.5rem;
  color: black;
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
  text-align: left;
  white-space: break-word;
  font-family: ${({ fontFamily }) => `"${fontFamily}"`};
  padding: 1rem;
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
`;

//Video Box
const VideoBox = styled.div`
  position: absolute;
  top: ${({ y }) => y}%;
  left: ${({ x }) => x}%;
  width: ${({ size }) => size.width}%;
  height: ${({ size }) => size.height}%;
`;

//Code Box
const CodeBox = styled.div`
  position: absolute;
  top: ${({ y }) => y}%;
  left: ${({ x }) => x}%;
  width: ${({ size }) => size.width}%;
  height: ${({ size }) => size.height}%;
  overflow: auto;
  font-size: ${({ fontSize }) => fontSize}em;
  padding: 1rem;
  box-sizing: border-box;
`;

const PreviewPage = () => {
  const navigate = useNavigate();
  const { id, pageNumber } = useParams();
  const [presentation, setPresentation] = useState(null);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(parseInt(pageNumber) - 1 || 0);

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
          const selectedPresentation = response.data.store.find((p) => p.id === parseInt(id));
          setPresentation(selectedPresentation);
        }
      } catch (_error) {
        console.error('Failed to load presentation.');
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
      navigate(`/preview/${id}/${currentSlideIndex + 1}`, { replace: true });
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

  //Convert a regular YouTube URL into an embeddable URL
  const convertToEmbedUrl = (url, autoplay) => {
    const videoId = url.includes('youtu.be')
      ? url.split('youtu.be/')[1].split('?')[0]
      : url.includes('watch?v=') ? url.split('watch?v=')[1].split('&')[0] : '';
    return `https://www.youtube.com/embed/${videoId}${autoplay ? '?autoplay=1' : ''}`;
  };

  if (!presentation) return <p>Loading...</p>;

  return (
    <Container>
      <SlideContainer>
        <EmptySlideBox
          style={{
            backgroundColor:
              presentation.slides[currentSlideIndex]?.background?.type === "solid"
                ? presentation.slides[currentSlideIndex].background.color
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
          {presentation.slides[currentSlideIndex]?.textBlocks?.map((textBlock, index) => (
            <TextBox
              key={index}
              x={textBlock.x}
              y={textBlock.y}
              size={textBlock.size}
              fontSize={textBlock.fontSize}
              color={textBlock.color}
              fontFamily={textBlock.fontFamily}
            >
              {textBlock.content}
            </TextBox>
          ))}
          <SlideNumber>{currentSlideIndex + 1}</SlideNumber>

          {/* Display the image block content of the current slide. */}
          {presentation.slides[currentSlideIndex]?.imageBlocks?.map((imageBlock, index) => (
            <ImageBlock
              key={index}
              src={imageBlock.url}
              alt={imageBlock.alt}
              size={imageBlock.size}
              x={imageBlock.x}
              y={imageBlock.y}
            />
          ))}

          {/* Display the code block content of the current slide. */}
          {presentation.slides[currentSlideIndex]?.videoBlocks?.map((video, index) => (
            <VideoBox
              key={index}
              x={video.x}
              y={video.y}
              size={video.size}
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
        {presentation.slides.length > 1 && (
          <>
            {currentSlideIndex > 0 && (
              <LeftArrowButton onClick={() => navigateSlide('prev')}>
                &larr;
              </LeftArrowButton>
            )}
            {currentSlideIndex < presentation.slides.length - 1 && (
              <RightArrowButton onClick={() => navigateSlide('next')}>
                &rarr;
              </RightArrowButton>
            )}
          </>
        )}
      </SlideContainer>
    </Container>
  );
};

export default PreviewPage;