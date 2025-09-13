import { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import {
  Box, Button, Input, useToast, Heading, VStack, HStack, Text,
  IconButton, Spinner, Divider, useColorModeValue,
  Table, Thead, Tbody, Tr, Th, Td,
} from '@chakra-ui/react';
import { ArrowRightIcon, RepeatIcon, DownloadIcon } from '@chakra-ui/icons';
import UniqueIdComponent from '../components/UniqueIdComponent';

const token = window.sessionStorage.getItem('uniqueId3');

// Utility for downloading arrays of objects as CSV files
const downloadCSV = (data, filename = "table_data.csv") => {
  if (!Array.isArray(data) || data.length === 0) return;
  const headers = Object.keys(data[0]);
  const csvRows = [
    headers.join(','),
    ...data.map(row =>
      headers.map(h => `"${(row[h] ?? '').toString().replace(/"/g, '""')}"`).join(',')
    )
  ].join('\n');
  const blob = new Blob([csvRows], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

// Table component with download button, only when table is rendered
const TableResult = ({ result }) => {
  if (!Array.isArray(result) || result.length === 0) return null;
  return (
    <Box w="full" overflowX="auto" position="relative" py={4}>
      <Box position="absolute" top={2} right={2} zIndex={1}>
        <IconButton
          aria-label="Download table data"
          icon={<DownloadIcon />}
          colorScheme="yellow"
          borderRadius="full"
          size="sm"
          onClick={() => downloadCSV(result, "table_data.csv")}
        />
      </Box>
      <Table variant="simple" size="sm" color="yellow.200" w="full" mt={8}>
        <Thead>
          <Tr>
            {Object.keys(result[0]).map(column => (
              <Th
                key={column}
                fontWeight="bold"
                fontSize="md"
                color="yellow.400"
                bg="gray.800"
                borderBottom="2px solid"
                borderColor="yellow.500"
                whiteSpace="nowrap"
              >
                {column}
              </Th>
            ))}
          </Tr>
        </Thead>
        <Tbody>
          {result.map((row, rowIndex) => (
            <Tr key={rowIndex}>
              {Object.keys(row).map(column => (
                <Td key={column}>{String(row[column])}</Td>
              ))}
            </Tr>
          ))}
        </Tbody>
      </Table>
    </Box>
  );
};
TableResult.propTypes = {
  result: PropTypes.array.isRequired,
};

// Helper: Renders bot reply with optional datasource info
const BotMessage = ({ content, datasource }) => {
  const cardBg = useColorModeValue('gray.600', 'gray.900');
  const dsColor = useColorModeValue('yellow.400', 'yellow.300');
  return (
    <Box>
      <Box>
        {typeof content === 'string' ? (
          <Text fontSize="md">{content}</Text>
        ) : (
          content
        )}
      </Box>
      {datasource && (
        <Box mt={4} bg={cardBg} rounded="md" px={4} py={2}>
          <Divider mb={1} borderColor={dsColor} />
          <Text fontSize="xs" color={dsColor} fontWeight="medium">
            Data source: {datasource}
          </Text>
        </Box>
      )}
    </Box>
  );
};
BotMessage.propTypes = {
  content: PropTypes.any.isRequired,
  datasource: PropTypes.string,
};

const toRawText = (result) => {
  if (Array.isArray(result)) {
    if (result.length === 0) return "";
    const headers = Object.keys(result[0]);
    const rows = result.map(row => headers.map(h => row[h]).join(", "));
    return [headers.join(", "), ...rows].join("\n");
  } else if (typeof result === "object" && result !== null) {
    return JSON.stringify(result, null, 2);
  } else if (typeof result === "string") {
    return result;
  } else {
    return "";
  }
};

const MeasurementsChat = () => {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const toast = useToast();
  const inputRef = useRef(null);
  const messagesEndRef = useRef(null);

  const bgColor = useColorModeValue('gray.800', 'gray.900');
  const userMsgBg = useColorModeValue('yellow.600', 'yellow.400');
  const userMsgColor = useColorModeValue('gray.900', 'gray.900');
  const botMsgBg = useColorModeValue('gray.700', 'gray.800');
  const botMsgColor = useColorModeValue('yellow.200', 'yellow.300');
  const borderColor = useColorModeValue('yellow.500', 'yellow.600');
  const inputBg = useColorModeValue('gray.900', 'gray.700');
  const placeholderColor = useColorModeValue('yellow.400', 'yellow.500');
  const headingColor = useColorModeValue('yellow.300', 'yellow.400');

  // Download all messages as .txt file (chat history)
  const downloadChatHistory = () => {
    const content = messages
      .map(msg => (msg.fromUser ? "User: " : "Bot: ") +
        (msg.rawText ? msg.rawText :
          (typeof msg.text === "string"
            ? msg.text
            : '')
        )
      )
      .join('\n\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'chat_history.txt');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const sendMessage = async () => {
    if (!inputText.trim()) {
      toast({
        title: 'Empty message',
        description: 'Please enter a message to send.',
        status: 'warning',
        duration: 3000,
      });
      return;
    }
    const messageId = Date.now();
    const userMessage = {
      id: messageId,
      text: inputText.trim(),
      rawText: inputText.trim(),
      fromUser: true,
      status: 'sent',
    };
    setMessages(msgs => [...msgs, userMessage]);
    setInputText('');
    setIsSending(true);

    console.log("TOKEN = ",token);

    try {
      const response = await fetch("http://127.0.0.1:8000/measurements-run-graph", {
        method: "POST",
        headers: { "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ question: userMessage.text }),
      });

      if (!response.ok) throw new Error('Failed to send message');
      const data = await response.json();

      if (!data.result && !data.datasource)
        throw new Error('No reply from server');

      let botContent;
      try {
        if (Array.isArray(data.result)) {
          botContent = <TableResult result={data.result} />;
        } else if (typeof data.result === 'object' && data.result !== null) {
          botContent = (
            <Box as="pre" fontSize="sm" whiteSpace="pre-wrap" userSelect="text" color={botMsgColor}>
              {JSON.stringify(data.result, null, 2)}
            </Box>
          );
        } else {
          const parsedResult = JSON.parse(data.result);
          botContent = String(parsedResult);
        }
      } catch {
        botContent = data.result;
      }

      const botRawText = toRawText(data.result);

      const botMessage = {
        id: messageId + 1,
        text: <BotMessage content={botContent} datasource={data.datasource} />,
        rawText: botRawText,
        fromUser: false,
        status: 'received',
      };
      setMessages(msgs => [...msgs, botMessage]);
    } catch (error) {
      setMessages(msgs =>
        msgs.map(m =>
          m.id === messageId ? { ...m, status: 'error' } : m
        )
      );
      toast({
        title: 'Error sending message',
        description: error.message || 'An unexpected error occurred.',
        status: 'error',
        duration: 5000,
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = e => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleReset = () => {
    setMessages([]);
    setInputText('');
  };

  return (
    <Box
      minH="90vh"
      bg={bgColor}
      display="flex"
      flexDirection="column"
      justifyContent="center"
      alignItems="center"
      px={4}
      py={6}
    >
      <UniqueIdComponent />
      <VStack
        spacing={1}
        w="full"
        maxW="4xl"
        bg={bgColor}
        border="1px solid"
        borderColor={borderColor}
        borderRadius="xl"
        boxShadow="lg"
        p={6}
        minH="70vh"
      >
        <HStack w="full" justifyContent="space-between">
          <Heading
            as="h1"
            size="lg"
            fontWeight="bold"
            color={headingColor}
            userSelect="none"
            whiteSpace="nowrap"
            overflow="hidden"
            textOverflow="ellipsis"
          >
            {import.meta.env.VITE_TITLE3 || 'Sensor Copilot'}
          </Heading>
          <IconButton
            aria-label="Download chat history"
            icon={<DownloadIcon />}
            colorScheme="yellow"
            borderRadius="full"
            variant="outline"
            size="md"
            onClick={downloadChatHistory}
          />
        </HStack>
        <Box
          flex="1"
          overflowY="auto"
          w="full"
          bg={useColorModeValue('gray.900', 'gray.800')}
          borderRadius="lg"
          p={4}
          border="1px solid"
          borderColor={borderColor}
          css={{
            scrollbarWidth: 'thin',
            scrollbarColor: `${botMsgBg} transparent`,
          }}
          maxHeight="50vh"
        >
          {messages.length === 0 ? (
            <Text color={placeholderColor} textAlign="center" mt={20} userSelect="none">
              Start the conversation...
            </Text>
          ) : (
            <>
              {messages.map(({ id, text, fromUser, status }) => (
                <HStack key={id} justifyContent={fromUser ? 'flex-end' : 'flex-start'} mb={3}>
                  <Box
                    maxW={fromUser ? "70%" : "100%"}
                    w="full"
                    bg={fromUser ? userMsgBg : botMsgBg}
                    color={fromUser ? userMsgColor : botMsgColor}
                    px={5}
                    py={3}
                    borderRadius="2xl"
                    boxShadow="md"
                    position="relative"
                    fontSize="md"
                    whiteSpace={typeof text === 'string' ? 'pre-wrap' : 'normal'}
                    overflowX="auto"
                  >
                    {typeof text === 'string' ? text : text}
                    {status === 'error' && (
                      <Text color="red.400" fontSize="xs" mt={1}>
                        Failed to send
                      </Text>
                    )}
                    {status === 'sent' && isSending && fromUser && (
                      <Spinner
                        size="xs"
                        color={userMsgColor}
                        position="absolute"
                        bottom={1}
                        right={3}
                      />
                    )}
                  </Box>
                </HStack>
              ))}
              <div ref={messagesEndRef} />
            </>
          )}
        </Box>

        <HStack as="form" w="full" spacing={3} onSubmit={e => { e.preventDefault(); sendMessage(); }}>
          <Input
            ref={inputRef}
            placeholder="Ask me anything..."
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            bg={inputBg}
            borderRadius="full"
            border="1px solid"
            borderColor={borderColor}
            _hover={{ borderColor }}
            _focus={{ borderColor, boxShadow: `0 0 0 1px ${borderColor}` }}
            fontSize="md"
            resize="none"
            color="yellow.300"
            _placeholder={{ color: 'yellow.500' }}
            isDisabled={isSending}
          />
          <IconButton
            type="submit"
            aria-label="Send message"
            icon={<ArrowRightIcon />}
            bg={userMsgBg}
            color={userMsgColor}
            _hover={{ bg: 'yellow.500' }}
            borderRadius="full"
            isDisabled={inputText.trim().length === 0 || isSending}
            size="lg"
          />
        </HStack>

        <Button
          leftIcon={<RepeatIcon />}
          variant="ghost"
          size="sm"
          onClick={handleReset}
          isDisabled={messages.length === 0 && !inputText}
          colorScheme="yellow"
          mt={2}
          color={headingColor}
          _hover={{ bg: 'yellow.900', color: 'white' }}
        >
          Reset
        </Button>
      </VStack>
    </Box>
  );
};

export default MeasurementsChat;
