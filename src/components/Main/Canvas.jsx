import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { styled } from '@mui/material/styles';
import {
  Paper,
  InputBase,
  IconButton,
  Typography,
  AppBar,
  Toolbar,
  Box,
  CircularProgress,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Undo as UndoIcon,
  Redo as RedoIcon,
  PlayArrow as PlayArrowIcon,
  CloudUpload as CloudUploadIcon,
  FileCopy as FileCopyIcon,
  Share as ShareIcon,
  Close as CloseIcon,
  Visibility as VisibilityIcon,
  Edit as EditIcon,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { dracula } from 'react-syntax-highlighter/dist/esm/styles/prism';
import Tooltip from '@mui/material/Tooltip';

// Styled Components
const StyledPaper = styled(Paper)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  margin: theme.spacing(2),
  borderRadius: theme.shape.borderRadius,
  overflow: 'hidden',
  border: `1px solid ${theme.palette.divider}`,
  minHeight: '400px',
}));

const StyledAppBar = styled(AppBar)(({ theme }) => ({
  backgroundColor: theme.palette.mode === 'dark' ? '#333' : '#f5f5f5',
  color: theme.palette.text.primary,
  boxShadow: 'none',
  borderBottom: `1px solid ${theme.palette.divider}`,
}));

const StyledToolbar = styled(Toolbar)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  padding: theme.spacing(1, 2),
  minHeight: 48,
}));

const StyledInputBase = styled(InputBase)(({ theme }) => ({
  flexGrow: 1,
  padding: theme.spacing(2),
  fontFamily: 'monospace',
  fontSize: '1rem',
  lineHeight: 1.5,
  backgroundColor: theme.palette.mode === 'dark' ? '#222' : '#fff',
  color: theme.palette.text.primary,
  minHeight: '200px',
  '& textarea, & div': {
    minHeight: 'inherit',
    outline: 'none',
  },
}));

const ActionIconButton = styled(IconButton)(({ theme }) => ({
  marginLeft: theme.spacing(1),
}));

const ExportButton = styled(IconButton)(({ theme }) => ({
  backgroundColor: theme.palette.primary.main,
  color: theme.palette.primary.contrastText,
  marginLeft: theme.spacing(2),
  padding: theme.spacing(1),
  '&:hover': {
    backgroundColor: theme.palette.primary.dark,
  },
}));

const LightTooltip = styled((props) => (
  <Tooltip {...props} classes={{ popper: props.className }} />
))(({ theme }) => ({
  '& .MuiTooltip-tooltip': {
    backgroundColor: theme.palette.background.paper,
    color: theme.palette.text.primary,
    boxShadow: theme.shadows[1],
    fontSize: 13,
    border: `1px solid ${theme.palette.divider}`,
  },
}));

// Animation Variants
const contentVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.2 } },
};

// Main Component
function Canvas() {
  const [inputText, setInputText] = useState('');
  const [isEditing, setIsEditing] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const inputRef = useRef(null);

  // Focus input when editing mode is enabled
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isEditing]);

  // Handle input change
  const handleInputChange = useCallback((event) => {
    setInputText(event.target.value);
  }, []);

  // Toggle edit/preview mode
  const toggleMode = useCallback(() => {
    setIsLoading(true);
    setIsEditing((prev) => !prev);
    setTimeout(() => setIsLoading(false), 300); // Simulate processing
  }, []);

  // Memoized markdown renderers
  const renderers = useMemo(
    () => ({
      code({ inline, className, children }) {
        const match = /language-(\w+)/.exec(className || '');
        const language = match ? match[1] : '';
        const codeString = String(children).replace(/\n$/, '');

        return !inline && language ? (
          <Box sx={{ my: 2 }}>
            <SyntaxHighlighter style={dracula} language={language} PreTag="div">
              {codeString}
            </SyntaxHighlighter>
          </Box>
        ) : (
          <code className={className}>{children}</code>
        );
      },
      heading({ level, children }) {
        const variant = `h${Math.min(level + 2, 6)}`;
        return (
          <Typography variant={variant} sx={{ my: 2 }}>
            {children}
          </Typography>
        );
      },
      paragraph({ children }) {
        return (
          <Typography variant="body1" sx={{ my: 1.5 }}>
            {children}
          </Typography>
        );
      },
      strong({ children }) {
        return (
          <Typography variant="subtitle2" component="strong">
            {children}
          </Typography>
        );
      },
      link({ href, children }) {
        return (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: theme.palette.primary.main }}
          >
            {children}
          </a>
        );
      },
    }),
    [theme.palette.primary.main]
  );

  return (
    <StyledPaper elevation={1}>
      <StyledAppBar position="static">
        <StyledToolbar>
          {isMobile ? (
            <>
              <LightTooltip title="Open Menu">
                <ActionIconButton aria-label="open menu">
                  <MenuIcon />
                </ActionIconButton>
              </LightTooltip>
              <Typography variant="subtitle1" sx={{ flexGrow: 1, fontWeight: 'bold' }}>
                Monitor
              </Typography>
            </>
          ) : (
            <>
              <Typography variant="subtitle1" sx={{ fontWeight: 'bold', flexGrow: 1 }}>
                System Performance Monitor
              </Typography>
              <LightTooltip title="Undo last action">
                <ActionIconButton aria-label="undo last action">
                  <UndoIcon />
                </ActionIconButton>
              </LightTooltip>
              <LightTooltip title="Redo last action">
                <ActionIconButton aria-label="redo last action">
                  <RedoIcon />
                </ActionIconButton>
              </LightTooltip>
              <LightTooltip title="Run code">
                <ActionIconButton aria-label="run code">
                  <PlayArrowIcon />
                </ActionIconButton>
              </LightTooltip>
              <LightTooltip title="Upload to Google Colab">
                <ActionIconButton aria-label="upload to Google Colab">
                  <CloudUploadIcon />
                </ActionIconButton>
              </LightTooltip>
              <LightTooltip title="Export to Google Colab">
                <ExportButton aria-label="export to Google Colab">
                  <FileCopyIcon />
                </ExportButton>
              </LightTooltip>
              <LightTooltip title="Share content">
                <ActionIconButton aria-label="share content">
                  <ShareIcon />
                </ActionIconButton>
              </LightTooltip>
            </>
          )}
          <LightTooltip title="Close editor">
            <ActionIconButton aria-label="close editor">
              <CloseIcon />
            </ActionIconButton>
          </LightTooltip>
        </StyledToolbar>
      </StyledAppBar>
      <Box sx={{ position: 'relative', flexGrow: 1 }}>
        <AnimatePresence mode="wait">
          {isEditing ? (
            <motion.div
              key="edit"
              variants={contentVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <StyledInputBase
                inputRef={inputRef}
                multiline
                fullWidth
                placeholder="Enter code or markdown here..."
                value={inputText}
                onChange={handleInputChange}
                minRows={15}
                aria-label="Markdown input editor"
              />
            </motion.div>
          ) : (
            <motion.div
              key="preview"
              variants={contentVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <StyledInputBase multiline fullWidth minRows={15} component="div">
                <ReactMarkdown components={renderers}>{inputText}</ReactMarkdown>
              </StyledInputBase>
            </motion.div>
          )}
        </AnimatePresence>
        {isLoading && (
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 10,
            }}
          >
            <CircularProgress size={40} />
          </Box>
        )}
      </Box>
      <LightTooltip title={isEditing ? 'Preview markdown' : 'Edit markdown'}>
        <ActionIconButton
          onClick={toggleMode}
          sx={{ position: 'absolute', bottom: 16, right: 16 }}
          aria-label={isEditing ? 'Preview markdown' : 'Edit markdown'}
        >
          {isEditing ? <VisibilityIcon /> : <EditIcon />}
        </ActionIconButton>
      </LightTooltip>
    </StyledPaper>
  );
}

export default Canvas;