import { Box, Flex } from "@chakra-ui/react";
import Sidebar from "./Sidebar";
import Header from "./Header";

const SIDEBAR_WIDTH = "220px"; // match Sidebar width

const Layout = ({ children }) => (
  <Flex minH="100vh">
    <Sidebar />
    {/* Main content area, right of the sidebar */}
    <Box ml={SIDEBAR_WIDTH} flex="1" bg="gray.900" minH="100vh">
      {/* Header sits at the top of the main area */}
      <Header />
      {/* Content goes below header */}
      <Box p={{ base: 2, md: 6 }}>
        {children}
      </Box>
    </Box>
  </Flex>
);

export default Layout;
