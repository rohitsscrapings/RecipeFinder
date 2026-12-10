
import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Button,
  Box,
  CssBaseline,
  ThemeProvider,
  createTheme
} from '@mui/material';

import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu';
import FavoriteIcon from '@mui/icons-material/Favorite';
import HomeIcon from '@mui/icons-material/Home';

import {
  BrowserRouter,
  Routes,
  Route,
  Link
} from 'react-router-dom';

const theme = createTheme({
  palette: {
    primary: {
      main: '#E65100'
    },
    background: {
      default: '#FFF8F2'
    }
  },
  shape: {
    borderRadius: 12
  }
});

function Home() {
  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h4" fontWeight="bold">
        Discover Recipes
      </Typography>

      <Typography color="text.secondary" sx={{ mt: 1 }}>
        Find something delicious to cook today.
      </Typography>
    </Container>
  );
}

function RecipeDetails() {
  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h4">
        Recipe Details
      </Typography>
    </Container>
  );
}

function Favorites() {
  return (
    <Container sx={{ py: 4 }}>
      <Typography variant="h4" fontWeight="bold">
        My Favourites
      </Typography>

      <Typography color="text.secondary" sx={{ mt: 2 }}>
        Your saved recipes will appear here.
      </Typography>
    </Container>
  );
}

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <BrowserRouter>
        <AppBar position="sticky">
          <Toolbar>
            <RestaurantMenuIcon sx={{ mr: 1 }} />

            <Typography variant="h6" fontWeight="bold">
              RecipeFinder
            </Typography>
          </Toolbar>
        </AppBar>

        <Box sx={{ minHeight: '80vh', pb: 8 }}>
          <Routes>
            <Route path="/" element={<Home />} />

            <Route
              path="/recipe/:id"
              element={<RecipeDetails />}
            />

            <Route
              path="/favorites"
              element={<Favorites />}
            />
          </Routes>
        </Box>

        <Box
          sx={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            bgcolor: 'background.paper',
            display: 'flex',
            justifyContent: 'space-around',
            p: 1,
            borderTop: '1px solid #ddd'
          }}
        >
          <Button
            component={Link}
            to="/"
            startIcon={<HomeIcon />}
          >
            Discover
          </Button>

          <Button
            component={Link}
            to="/favorites"
            startIcon={<FavoriteIcon />}
          >
            Favourites
          </Button>
        </Box>
      </BrowserRouter>
    </ThemeProvider>
  );
}
