// track searches made by the user
import { Client, Databases, ID, Query, Account } from 'react-native-appwrite';  

const projectId = process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!;
const databaseId = process.env.EXPO_PUBLIC_APPWRITE_DATABASE_ID!;
const collectionId = process.env.EXPO_PUBLIC_APPWRITE_COLLECTION_ID!;
const apiKey = process.env.EXPO_PUBLIC_MOVIE_API_KEY ?? '';


const client = new Client()
    .setEndpoint('https://cloud.appwrite.io/v1') // Your Appwrite Endpoint
    .setProject(projectId) // Your Appwrite Project ID

const database = new Databases(client);

export const updateSearchCount = async (query: string, movie: Movie) => {

    try {
        const result = await database.listDocuments(databaseId, collectionId, [
            Query.equal('searchTerm', query)
        ])

        // check if a record of that serach has already been stored
        if (result.documents.length > 0) {
            const existingMovie = result.documents[0];

            // increment the searchCount field
            await database.updateDocument(databaseId, collectionId, existingMovie.$id, {
                count: existingMovie.count + 1,
            });
        } else {
            // create a new document with searchCount set to 1
            await database.createDocument(databaseId, collectionId, ID.unique(), {
                searchTerm: query,
                count: 1,
                poster_url: `https://image.tmdb.org/t/p/w500${movie.poster_path}`,
                movie_id: movie.id,
                title: movie.title,
            });
        }
    } catch(error) {
        console.log(error);
        throw error;
    }
    // if a document is found increment the searchCount field
    // if no document is found 
        // create a new document in Appwrite database -->  1

}


export const getTrendingMovies = async (): Promise<TrendingMovie[] | undefined> => {
    try {
        const result = await database.listDocuments(databaseId, collectionId, [
            Query.limit(10),
            Query.orderDesc('count'),
        ])

        return result.documents as unknown as TrendingMovie[];
    } catch (error) {
        console.error('Error fetching trending movies:', error);
        return undefined;
    }
}



//saved movies

// create a new collection for saved movies
const savedMoviesCollectionId = process.env.EXPO_PUBLIC_SAVED_MOVIES_COLLECTION_ID!;

const databases = new Databases(client);
const account = new Account(client);

// Interface for saved movie document
interface SavedMovie {
  $id?: string;
  user_id: string;
  movie_id: number;
  title: string;
  poster_path?: string;
  backdrop_path?: string;
  overview?: string;
  release_date?: string;
  vote_average?: number;
  genre_ids?: number[];
  saved_at: string;
  poster_url?: string; // To match your existing structure
}

// Get all saved movies for the current user
export const getSavedMovies = async (): Promise<SavedMovie[]> => {
  try {
    // Get current user
    const user = await account.get();
    
    // Query saved movies for this user
    const response = await databases.listDocuments(
      databaseId,
      savedMoviesCollectionId,
      [
        Query.equal('user_id', user.$id),
        Query.orderDesc('saved_at') // Most recently saved first
      ]
    );
    
    return response.documents.map((doc: any) => ({
      $id: doc.$id,
      user_id: doc.user_id,
      movie_id: doc.movie_id,
      title: doc.title,
      poster_path: doc.poster_path,
      backdrop_path: doc.backdrop_path,
      overview: doc.overview,
      release_date: doc.release_date,
      vote_average: doc.vote_average,
      genre_ids: doc.genre_ids,
      saved_at: doc.saved_at,
      poster_url: doc.poster_url,
    })) as SavedMovie[];
  } catch (error) {
    console.error('Error fetching saved movies:', error);
    throw new Error('Failed to fetch saved movies');
  }
};

// Add a movie to saved list
export const addSavedMovie = async (movieData: any): Promise<SavedMovie> => {
  try {
    // Get current user
    const user = await account.get();
    
    // Check if movie is already saved
    const existingMovie = await databases.listDocuments(
      databaseId,
      savedMoviesCollectionId,
      [
        Query.equal('user_id', user.$id),
        Query.equal('movie_id', movieData.id)
      ]
    );
    
    if (existingMovie.documents.length > 0) {
      throw new Error('Movie is already saved');
    }
    
    // Create saved movie document (matching your data structure)
    const savedMovie = {
      user_id: user.$id,
      movie_id: movieData.id,
      title: movieData.title,
      poster_path: movieData.poster_path,
      poster_url: `https://image.tmdb.org/t/p/w500${movieData.poster_path}`, // Match your existing structure
      backdrop_path: movieData.backdrop_path,
      overview: movieData.overview,
      release_date: movieData.release_date,
      vote_average: movieData.vote_average,
      genre_ids: movieData.genre_ids,
      saved_at: new Date().toISOString()
    };
    
    const response = await databases.createDocument(
      databaseId,
      savedMoviesCollectionId,
      ID.unique(),
      savedMovie
    );
    
    // Map the response to SavedMovie type explicitly
    return {
      $id: response.$id,
      user_id: response.user_id,
      movie_id: response.movie_id,
      title: response.title,
      poster_path: response.poster_path,
      poster_url: response.poster_url,
      backdrop_path: response.backdrop_path,
      overview: response.overview,
      release_date: response.release_date,
      vote_average: response.vote_average,
      genre_ids: response.genre_ids,
      saved_at: response.saved_at,
    } as SavedMovie;
  } catch (error) {
    console.error('Error saving movie:', error);
    throw error;
  }
};

// Remove a movie from saved list
export const removeSavedMovie = async (movieId: string): Promise<void> => {
  try {
    // Get current user
    const user = await account.get();
    
    // Find the saved movie document
    const savedMovies = await databases.listDocuments(
      databaseId,
      savedMoviesCollectionId,
      [
        Query.equal('user_id', user.$id),
        Query.equal('movie_id', parseInt(movieId))
      ]
    );
    
    if (savedMovies.documents.length === 0) {
      throw new Error('Movie not found in saved list');
    }
    
    // Delete the document
    await databases.deleteDocument(
      databaseId,
      savedMoviesCollectionId,
      savedMovies.documents[0].$id
    );
  } catch (error) {
    console.error('Error removing saved movie:', error);
    throw error;
  }
};

// Check if a movie is saved
export const isMovieSaved = async (movieId: number): Promise<boolean> => {
  try {
    const user = await account.get();
    
    const response = await databases.listDocuments(
      databaseId,
      savedMoviesCollectionId,
      [
        Query.equal('user_id', user.$id),
        Query.equal('movie_id', movieId)
      ]
    );
    
    return response.documents.length > 0;
  } catch (error) {
    console.error('Error checking if movie is saved:', error);
    return false;
  }
};

// Get saved movies count for user
export const getSavedMoviesCount = async (): Promise<number> => {
  try {
    const user = await account.get();
    
    const response = await databases.listDocuments(
      databaseId,
      savedMoviesCollectionId,
      [
        Query.equal('user_id', user.$id),
        Query.limit(1) // We only need the count
      ]
    );
    
    return response.total;
  } catch (error) {
    console.error('Error getting saved movies count:', error);
    return 0;
  }
};

// Get most saved movies across all users (for trending/popular saved movies)
export const getMostSavedMovies = async (limit: number = 10): Promise<any[]> => {
  try {
    // This would require aggregation - for now, we'll return saved movies ordered by save date
    const response = await databases.listDocuments(
      databaseId,
      savedMoviesCollectionId,
      [
        Query.limit(limit),
        Query.orderDesc('saved_at')
      ]
    );
    
    return response.documents;
  } catch (error) {
    console.error('Error getting most saved movies:', error);
    return [];
  }
};

// Clear all saved movies for user (optional utility function)
export const clearAllSavedMovies = async (): Promise<void> => {
  try {
    const user = await account.get();
    
    const response = await databases.listDocuments(
      databaseId,
      savedMoviesCollectionId,
      [Query.equal('user_id', user.$id)]
    );
    
    // Delete all documents
    const deletePromises = response.documents.map(doc =>
      databases.deleteDocument(databaseId, savedMoviesCollectionId, doc.$id)
    );
    
    await Promise.all(deletePromises);
  } catch (error) {
    console.error('Error clearing saved movies:', error);
    throw error;
  }
};

// Get user's saved movies by genre
export const getSavedMoviesByGenre = async (genreId: number): Promise<SavedMovie[]> => {
  try {
    const user = await account.get();
    
    const response = await databases.listDocuments(
      databaseId,
      savedMoviesCollectionId,
      [
        Query.equal('user_id', user.$id),
        Query.contains('genre_ids', genreId.toString()),
        Query.orderDesc('saved_at')
      ]
    );
    
    return response.documents.map((doc: any) => ({
      $id: doc.$id,
      user_id: doc.user_id,
      movie_id: doc.movie_id,
      title: doc.title,
      poster_path: doc.poster_path,
      backdrop_path: doc.backdrop_path,
      overview: doc.overview,
      release_date: doc.release_date,
      vote_average: doc.vote_average,
      genre_ids: doc.genre_ids,
      saved_at: doc.saved_at,
      poster_url: doc.poster_url,
    })) as SavedMovie[];
  } catch (error) {
    console.error('Error fetching saved movies by genre:', error);
    return [];
  }
};