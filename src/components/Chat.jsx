import { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import {
  Box, Button, Input, useToast, Heading, VStack, HStack, Text,
  IconButton, Spinner, useColorModeValue,
  Table, Thead, Tbody, Tr, Th, Td,
} from '@chakra-ui/react';
import { ArrowRightIcon, RepeatIcon } from '@chakra-ui/icons';

// Chakra UI table component for rendering tabular data
const TableResult = ({ result }) => {
  if (!Array.isArray(result) || result.length === 0) return null;

  return (
    <Box w="full" overflowX="auto">
      <Table variant="simple" size="sm" color="yellow.200" w="full">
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

const Chat = () => {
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

  // Scroll to last message when messages update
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
      fromUser: true,
      status: 'sent',
    };
    setMessages(msgs => [...msgs, userMessage]);
    setInputText('');
    setIsSending(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/run-graph", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: userMessage.text }),
      });

      if (!response.ok) throw new Error('Failed to send message');

      const data = await response.json();
      console.log('Server Response:', data);

      if (!data.result) throw new Error('No reply from server');

      let botContent;

      try {
        if (Array.isArray(data.result)) {
          // Render table for array of objects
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

      const botMessage = {
        id: messageId + 1,
        text: botContent,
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
          {import.meta.env.VITE_TITLE || 'Maintenance Copilot'}
        </Heading>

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
                    {typeof text === 'string' ? text : text /* JSX element like TableResult */}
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

export default Chat;
