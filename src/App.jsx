
import { useState, useEffect } from 'react';

import {
  AppBar,
  Toolbar,
  Typography,
  Container,
  Button,
  Box,
  CssBaseline,
  ThemeProvider,
  createTheme,
  TextField,
  Card,
  CardMedia,
  CardContent,
  CircularProgress,
  Alert,
  IconButton,
  Chip,
  Stack
} from '@mui/material';

import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import HomeIcon from '@mui/icons-material/Home';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import LightModeIcon from '@mui/icons-material/LightMode';
import SearchIcon from '@mui/icons-material/Search';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useParams,
  useLocation
} from 'react-router-dom';

const API = 'https://www.themealdb.com/api/json/v1/1';

// Reusable recipe card
function RecipeCard({ meal, favorites, toggleFavorite }) {
  const saved = favorites.some(
    item => item.idMeal === meal.idMeal
  );

  return (
    <Card sx={{ height: '100%' }}>
      <Box sx={{ position: 'relative' }}>
        <CardMedia
          component="img"
          height="210"
          image={meal.strMealThumb}
          alt={meal.strMeal}
          sx={{ objectFit: 'cover' }}
        />

        <IconButton
          aria-label={saved ? 'Remove favourite' : 'Save favourite'}
          onClick={() => toggleFavorite(meal)}
          sx={{
            position: 'absolute',
            top: 10,
            right: 10,
            bgcolor: 'background.paper',
            color: 'primary.main',
            '&:hover': {
              bgcolor: 'background.paper'
            }
          }}
        >
          {saved ? <FavoriteIcon /> : <FavoriteBorderIcon />}
        </IconButton>
      </Box>

      <CardContent>
        <Typography variant="h6" fontWeight="bold">
          {meal.strMeal}
        </Typography>

        <Typography color="text.secondary" sx={{ mb: 2 }}>
          {meal.strArea} · {meal.strCategory}
        </Typography>

        <Button
          component={Link}
          to={`/recipe/${meal.idMeal}`}
          variant="outlined"
          fullWidth
          sx={{ minHeight: 44 }}
        >
          View Recipe
        </Button>
      </CardContent>
    </Card>
  );
}

// Discover screen
function Home({ favorites, toggleFavorite }) {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('chicken');
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [validation, setValidation] = useState('');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchMeals() {
      setLoading(true);
      setError('');

      try {
        const response = await fetch(
          `${API}/search.php?s=${encodeURIComponent(query)}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error('Unable to load recipes.');
        }

        const data = await response.json();

        if (!controller.signal.aborted) {
          setMeals(data.meals || []);
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(
            'Unable to load recipes. Please check your connection.'
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchMeals();

    return () => controller.abort();
  }, [query, retry]);

  function handleSearch(event) {
    event.preventDefault();

    if (search.trim().length < 2) {
      setValidation('Enter at least 2 letters.');
      return;
    }

    setValidation('');
    setQuery(search.trim());
    setRetry(previous => previous + 1);
  }

  return (
    <Container maxWidth="md" sx={{ py: 3 }}>
      <Typography variant="h4" fontWeight="bold">
        Discover Recipes
      </Typography>

      <Typography
        color="text.secondary"
        sx={{ mt: 1, mb: 3 }}
      >
        Find something delicious to cook today.
      </Typography>

      <Box
        component="form"
        onSubmit={handleSearch}
        sx={{ mb: 3 }}
      >
        <TextField
          fullWidth
          label="Search recipes"
          placeholder="Chicken, pasta, pizza..."
          value={search}
          onChange={event => {
            setSearch(event.target.value);
            setValidation('');
          }}
          error={Boolean(validation)}
          helperText={validation}
        />

        <Button
          type="submit"
          variant="contained"
          startIcon={<SearchIcon />}
          fullWidth
          sx={{ mt: 2, py: 1.5 }}
        >
          Search Recipes
        </Button>
      </Box>

      {loading && (
        <Box sx={{ textAlign: 'center', py: 5 }}>
          <CircularProgress />

          <Typography sx={{ mt: 2 }}>
            Loading recipes...
          </Typography>
        </Box>
      )}

      {!loading && error && (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              onClick={() => setRetry(previous => previous + 1)}
            >
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {!loading && !error && meals.length === 0 && (
        <Alert severity="info">
          No recipes found. Try another search.
        </Alert>
      )}

      {!loading && !error && meals.length > 0 && (
        <>
          <Typography
            color="text.secondary"
            sx={{ mb: 2 }}
          >
            {meals.length} recipes found for "{query}"
          </Typography>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'minmax(0, 1fr)',
                sm: 'repeat(2, minmax(0, 1fr))'
              },
              gap: 2
            }}
          >
            {meals.map(meal => (
              <RecipeCard
                key={meal.idMeal}
                meal={meal}
                favorites={favorites}
                toggleFavorite={toggleFavorite}
              />
            ))}
          </Box>
        </>
      )}
    </Container>
  );
}

// Recipe details screen
function RecipeDetails({ favorites, toggleFavorite }) {
  const { id } = useParams();

  const [meal, setMeal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function fetchRecipe() {
      setLoading(true);
      setError('');
      setMeal(null);

      try {
        const response = await fetch(
          `${API}/lookup.php?i=${encodeURIComponent(id)}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error('Unable to load recipe.');
        }

        const data = await response.json();

        if (!controller.signal.aborted) {
          setMeal(data.meals?.[0] || null);
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(
            'Unable to load recipe. Please try again.'
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchRecipe();

    return () => controller.abort();
  }, [id]);

  if (loading) {
    return (
      <Container sx={{ py: 5, textAlign: 'center' }}>
        <CircularProgress />

        <Typography sx={{ mt: 2 }}>
          Loading recipe...
        </Typography>
      </Container>
    );
  }

  if (error || !meal) {
    return (
      <Container sx={{ py: 3 }}>
        <Alert severity={error ? 'error' : 'info'}>
          {error || 'Recipe not found.'}
        </Alert>

        <Button component={Link} to="/" sx={{ mt: 2 }}>
          Back to Discover
        </Button>
      </Container>
    );
  }

  const ingredients = [];

  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];

    if (ingredient && ingredient.trim()) {
      ingredients.push({
        ingredient: ingredient.trim(),
        measure: measure?.trim() || ''
      });
    }
  }

  const saved = favorites.some(
    item => item.idMeal === meal.idMeal
  );

  return (
    <Container maxWidth="sm" sx={{ py: 3 }}>
      <Button
        component={Link}
        to="/"
        startIcon={<ArrowBackIcon />}
        sx={{ mb: 2 }}
      >
        Back to Discover
      </Button>

      <Card>
        <CardMedia
          component="img"
          height="280"
          image={meal.strMealThumb}
          alt={meal.strMeal}
          sx={{ objectFit: 'cover' }}
        />

        <CardContent>
          <Typography variant="h4" fontWeight="bold">
            {meal.strMeal}
          </Typography>

          <Stack
            direction="row"
            spacing={1}
            useFlexGap
            flexWrap="wrap"
            sx={{ mt: 2 }}
          >
            {meal.strArea && (
              <Chip label={meal.strArea} />
            )}

            {meal.strCategory && (
              <Chip
                label={meal.strCategory}
                color="primary"
                variant="outlined"
              />
            )}
          </Stack>

          <Button
            variant={saved ? 'outlined' : 'contained'}
            fullWidth
            startIcon={
              saved ? <FavoriteIcon /> : <FavoriteBorderIcon />
            }
            onClick={() => toggleFavorite(meal)}
            sx={{ mt: 3, py: 1.5 }}
          >
            {saved
              ? 'Remove from Favourites'
              : 'Add to Favourites'}
          </Button>
        </CardContent>
      </Card>

      <Typography
        variant="h5"
        fontWeight="bold"
        sx={{ mt: 3, mb: 2 }}
      >
        Ingredients
      </Typography>

      <Card sx={{ p: 2 }}>
        {ingredients.map((item, index) => (
          <Box
            key={index}
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: 2,
              py: 1.5,
              borderBottom: '1px solid',
              borderColor: 'divider'
            }}
          >
            <Typography sx={{ overflowWrap: 'anywhere' }}>
              {item.ingredient}
            </Typography>

            <Typography
              color="text.secondary"
              sx={{
                textAlign: 'right',
                overflowWrap: 'anywhere'
              }}
            >
              {item.measure}
            </Typography>
          </Box>
        ))}
      </Card>

      <Typography
        variant="h5"
        fontWeight="bold"
        sx={{ mt: 3, mb: 2 }}
      >
        Cooking Instructions
      </Typography>

      <Card sx={{ p: 2 }}>
        <Typography
          sx={{
            whiteSpace: 'pre-line',
            lineHeight: 1.8,
            overflowWrap: 'anywhere'
          }}
        >
          {meal.strInstructions || 'Instructions unavailable.'}
        </Typography>
      </Card>

      {meal.strYoutube && (
        <Button
          component="a"
          href={meal.strYoutube}
          target="_blank"
          rel="noopener noreferrer"
          variant="contained"
          fullWidth
          sx={{ mt: 3, py: 1.5 }}
        >
          Watch Cooking Video
        </Button>
      )}
    </Container>
  );
}

// Favourites screen
function Favorites({ favorites, toggleFavorite }) {
  return (
    <Container maxWidth="md" sx={{ py: 3 }}>
      <Typography variant="h4" fontWeight="bold">
        My Favourites
      </Typography>

      <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>
        {favorites.length} saved recipes
      </Typography>

      {favorites.length === 0 ? (
        <Card sx={{ p: 4, textAlign: 'center' }}>
          <FavoriteBorderIcon
            sx={{ fontSize: 55, color: 'primary.main' }}
          />

          <Typography variant="h6" sx={{ mt: 2 }}>
            No saved recipes yet
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Tap the heart on any recipe to save it here.
          </Typography>

          <Button
            component={Link}
            to="/"
            variant="contained"
            sx={{ mt: 3 }}
          >
            Discover Recipes
          </Button>
        </Card>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: 'minmax(0, 1fr)',
              sm: 'repeat(2, minmax(0, 1fr))'
            },
            gap: 2
          }}
        >
          {favorites.map(meal => (
            <RecipeCard
              key={meal.idMeal}
              meal={meal}
              favorites={favorites}
              toggleFavorite={toggleFavorite}
            />
          ))}
        </Box>
      )}
    </Container>
  );
}

// Scroll to top when changing screens
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

// Bottom navigation
function Navigation() {
  const { pathname } = useLocation();

  return (
    <Box
      component="nav"
      sx={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 1100,
        bgcolor: 'background.paper',
        display: 'flex',
        justifyContent: 'space-around',
        gap: 1,
        p: 1,
        borderTop: '1px solid',
        borderColor: 'divider'
      }}
    >
      <Button
        component={Link}
        to="/"
        variant={pathname === '/' ? 'contained' : 'text'}
        startIcon={<HomeIcon />}
        sx={{ minHeight: 44 }}
      >
        Discover
      </Button>

      <Button
        component={Link}
        to="/favorites"
        variant={pathname === '/favorites' ? 'contained' : 'text'}
        startIcon={<FavoriteIcon />}
        sx={{ minHeight: 44 }}
      >
        Favourites
      </Button>
    </Box>
  );
}

// Main application
export default function App() {
  const [favorites, setFavorites] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem('recipefinder.favorites') || '[]'
      );

      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem('recipefinder.darkMode') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        'recipefinder.favorites',
        JSON.stringify(favorites)
      );
    } catch (error) {
      console.warn('Unable to save favourites', error);
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(
        'recipefinder.darkMode',
        String(darkMode)
      );
    } catch (error) {
      console.warn('Unable to save theme', error);
    }
  }, [darkMode]);

  function toggleFavorite(meal) {
    setFavorites(previous =>
      previous.some(item => item.idMeal === meal.idMeal)
        ? previous.filter(item => item.idMeal !== meal.idMeal)
        : [...previous, meal]
    );
  }

  const theme = createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      primary: {
        main: darkMode ? '#FF9800' : '#E65100'
      },
      background: {
        default: darkMode ? '#121212' : '#FFF8F2',
        paper: darkMode ? '#1E1E1E' : '#FFFFFF'
      }
    },
    shape: {
      borderRadius: 12
    },
    typography: {
      fontFamily: 'Arial, Helvetica, sans-serif',
      button: {
        textTransform: 'none',
        fontWeight: 600
      }
    }
  });

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <BrowserRouter>
        <ScrollToTop />

        <AppBar position="sticky">
          <Toolbar>
            <RestaurantMenuIcon sx={{ mr: 1 }} />

            <Typography
              variant="h6"
              fontWeight="bold"
              sx={{ flexGrow: 1 }}
            >
              RecipeFinder
            </Typography>

            <IconButton
              color="inherit"
              aria-label={
                darkMode
                  ? 'Switch to light mode'
                  : 'Switch to dark mode'
              }
              onClick={() => setDarkMode(previous => !previous)}
            >
              {darkMode ? <LightModeIcon /> : <DarkModeIcon />}
            </IconButton>
          </Toolbar>
        </AppBar>

        <Box sx={{ minHeight: '80vh', pb: 12 }}>
          <Routes>
            <Route
              path="/"
              element={
                <Home
                  favorites={favorites}
                  toggleFavorite={toggleFavorite}
                />
              }
            />

            <Route
              path="/recipe/:id"
              element={
                <RecipeDetails
                  favorites={favorites}
                  toggleFavorite={toggleFavorite}
                />
              }
            />

            <Route
              path="/favorites"
              element={
                <Favorites
                  favorites={favorites}
                  toggleFavorite={toggleFavorite}
                />
              }
            />

            <Route
              path="*"
              element={
                <Container sx={{ py: 4 }}>
                  <Alert severity="info">
                    Page not found.
                  </Alert>

                  <Button
                    component={Link}
                    to="/"
                    sx={{ mt: 2 }}
                  >
                    Back to Discover
                  </Button>
                </Container>
              }
            />
          </Routes>
        </Box>

        <Navigation />
      </BrowserRouter>
    </ThemeProvider>
  );
}
