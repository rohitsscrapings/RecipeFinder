import { useState, useEffect } from 'react';
import { TextField, Card, CardMedia, CardContent, CircularProgress, Alert } from '@mui/material';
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
  Link,
  useParams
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
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('chicken');
  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [validation, setValidation] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function fetchMeals() {
      setLoading(true);
      setError('');

      try {
        const response = await fetch(
          `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error('Unable to load recipes.');
        }

        const data = await response.json();
        setMeals(data.meals || []);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError('Unable to load recipes. Please try again.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchMeals();

    return () => controller.abort();
  }, [query]);

  function handleSearch(event) {
    event.preventDefault();

    if (search.trim().length < 2) {
      setValidation('Enter at least 2 letters.');
      return;
    }

    setValidation('');
    setQuery(search.trim());
  }

  return (
    <Container maxWidth="md" sx={{ py: 3 }}>
      <Typography variant="h4" fontWeight="bold">
        Discover Recipes
      </Typography>

      <Typography color="text.secondary" sx={{ mt: 1, mb: 3 }}>
        Find something delicious to cook today.
      </Typography>

      <Box component="form" onSubmit={handleSearch} sx={{ mb: 3 }}>
        <TextField
          fullWidth
          label="Search recipes"
          placeholder="Chicken, pasta, pizza..."
          value={search}
          onChange={event => setSearch(event.target.value)}
          error={Boolean(validation)}
          helperText={validation}
        />

        <Button
          type="submit"
          variant="contained"
          fullWidth
          sx={{ mt: 2, py: 1.5 }}
        >
          Search Recipes
        </Button>
      </Box>

      {loading && (
        <Box sx={{ textAlign: 'center', py: 4 }}>
          <CircularProgress />
          <Typography>Loading recipes...</Typography>
        </Box>
      )}

      {!loading && error && (
        <Alert severity="error">{error}</Alert>
      )}

      {!loading && !error && meals.length === 0 && (
        <Alert severity="info">No recipes found.</Alert>
      )}

      {!loading && !error && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)'
            },
            gap: 2
          }}
        >
          {meals.map(meal => (
            <Card key={meal.idMeal}>
              <CardMedia
                component="img"
                height="200"
                image={meal.strMealThumb}
                alt={meal.strMeal}
              />

              <CardContent>
                <Typography variant="h6" fontWeight="bold">
                  {meal.strMeal}
                </Typography>

                <Typography color="text.secondary">
                  {meal.strArea} · {meal.strCategory}
                </Typography>

                <Button
                  component={Link}
                  to={`/recipe/${meal.idMeal}`}
                  variant="outlined"
                  fullWidth
                  sx={{ mt: 2 }}
                >
                  View Recipe
                </Button>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}
    </Container>
  );
}


function RecipeDetails() {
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
          `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${encodeURIComponent(id)}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error('Unable to load recipe.');
        }

        const data = await response.json();
        setMeal(data.meals?.[0] || null);

      } catch (err) {
        if (err.name !== 'AbortError') {
          setError('Unable to load recipe. Please try again.');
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

  return (
    <Container maxWidth="sm" sx={{ py: 3 }}>

      <Button component={Link} to="/" sx={{ mb: 2 }}>
        ← Back to Discover
      </Button>

      <Card>
        <CardMedia
          component="img"
          height="280"
          image={meal.strMealThumb}
          alt={meal.strMeal}
        />

        <CardContent>
          <Typography variant="h4" fontWeight="bold">
            {meal.strMeal}
          </Typography>

          <Typography
            color="text.secondary"
            sx={{ mt: 1 }}
          >
            {meal.strArea} · {meal.strCategory}
          </Typography>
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
            <Typography>{item.ingredient}</Typography>

            <Typography color="text.secondary">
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
            lineHeight: 1.8
          }}
        >
          {meal.strInstructions}
        </Typography>
      </Card>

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
