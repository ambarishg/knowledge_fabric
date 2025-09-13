import { Box, VStack, IconButton, Text, useColorModeValue, Divider } from "@chakra-ui/react";
import { ChatIcon  } from "@chakra-ui/icons";
import { Link, useLocation } from "react-router-dom";

const navLinks = [
  { label: "Chat", icon: ChatIcon, to: "/chat" },
  { label: "EAM Chat", icon: ChatIcon, to: "/eam-chat" },  // New EAM Chat link
  { label: "Sensor Chat", icon: ChatIcon, to: "/sensor-chat" },  // New EAM Chat link
];


const Sidebar = () => {
  const bg = useColorModeValue("gray.900", "gray.800");
  const activeBg = useColorModeValue("yellow.500", "yellow.700");
  const color = useColorModeValue("yellow.300", "yellow.200");
  const location = useLocation();

  return (
    <Box
      position="fixed"
      left={0}
      top={0}
      h="100vh"
      w="220px"
      bg={bg}
      borderRight="2px solid"
      borderColor="yellow.700"
      zIndex={100}
      py={8}
      px={4}
      boxShadow="xl"
      display="flex"
      flexDirection="column"
      alignItems="flex-start"
    >
      <Text
        fontSize="2xl"
        fontWeight="bold"
        mb={8}
        color={color}
        userSelect="none"
        letterSpacing="wide"
      >
        Maintenance Copilot
      </Text>
      <Divider mb={4} borderColor="yellow.400" />
      <VStack spacing={2} align="stretch" w="full" flex={1}>
        {navLinks.map(link => {
          const isActive = location.pathname === link.to;
          return (
            <Link to={link.to} key={link.to}>
              <Box
                bg={isActive ? activeBg : "transparent"}
                borderRadius="lg"
                px={3}
                py={2}
                color={isActive ? "gray.900" : color}
                _hover={{ bg: activeBg, color: "gray.900" }}
                transition="background 0.2s"
                display="flex"
                alignItems="center"
                fontWeight={isActive ? "bold" : "normal"}
                fontSize="lg"
              >
                <IconButton
                  icon={<link.icon />}
                  size="sm"
                  variant="ghost"
                  mr={3}
                  aria-label={link.label}
                  color={isActive ? "gray.900" : color}
                  _hover={{ bg: "transparent" }}
                  _active={{ bg: "transparent" }}
                  pointerEvents="none"
                />
                {link.label}
              </Box>
            </Link>
          );
        })}
      </VStack>
    </Box>
  );
};

export default Sidebar;
