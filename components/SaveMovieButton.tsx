// SaveMovieButton.tsx - Component to add/remove movies from saved list
import React, { useState, useEffect } from 'react';
import { TouchableOpacity, Image, Alert } from 'react-native';
import { addSavedMovie, removeSavedMovie, isMovieSaved } from '@/services/appwrite';
import { icons } from '@/app/constants/icons';

interface SaveMovieButtonProps {
  movie: any; // The movie object from TMDB API
  size?: number;
  onToggle?: (isSaved: boolean) => void;
}

const SaveMovieButton: React.FC<SaveMovieButtonProps> = ({ 
  movie, 
  size = 20,
  onToggle 
}) => {
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  // Check if movie is already saved on component mount
  useEffect(() => {
    checkIfSaved();
  }, [movie.id]);

  const checkIfSaved = async () => {
    try {
      const saved = await isMovieSaved(movie.id);
      setIsSaved(saved);
    } catch (error) {
      console.error('Error checking saved status:', error);
    }
  };

  const handleToggleSave = async () => {
    if (loading) return;

    setLoading(true);
    try {
      if (isSaved) {
        // Remove from saved
        await removeSavedMovie(movie.id.toString());
        setIsSaved(false);
        onToggle?.(false);
      } else {
        // Add to saved
        await addSavedMovie(movie);
        setIsSaved(true);
        onToggle?.(true);
      }
    } catch (error) {
      Alert.alert(
        'Error',
        error instanceof Error ? error.message : 'Failed to update saved movies'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <TouchableOpacity
      onPress={handleToggleSave}
      disabled={loading}
      className={`p-2 rounded-full ${isSaved ? 'bg-secondary' : 'bg-black/50'}`}
    >
      <Image
        source={isSaved ? icons.save : icons.save} // You might want different icons for saved/unsaved
        className={`w-${size/4} h-${size/4}`}
        tintColor={isSaved ? '#151312' : '#A8B5DB'}
        style={{ 
          width: size, 
          height: size,
          opacity: loading ? 0.5 : 1 
        }}
      />
    </TouchableOpacity>
  );
};

export default SaveMovieButton;