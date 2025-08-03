import "@/app/global.css"
import { ActivityIndicator, FlatList, Image, ScrollView, Text, View, TouchableOpacity, Alert } from "react-native";
import { images } from "../constants/images";
import { icons } from "../constants/icons";
import SearchBar from "@/components/SearchBar";
import { useRouter } from "expo-router";
import MovieCard from "@/components/MovieCard";
import { useEffect, useState } from "react";
import { getSavedMovies, removeSavedMovie, addSavedMovie } from "@/services/appwrite";
import useFetch from "../../services/useFetch";

export default function Saved() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredMovies, setFilteredMovies] = useState<any[]>([]);

  const { 
    data: savedMovies,
    loading: savedMoviesLoading,
    error: savedMoviesError,
    refetch: refetchSavedMovies
  } = useFetch(getSavedMovies);

  // Filter movies based on search query
  useEffect(() => {
    if (savedMovies) {
      if (searchQuery.trim()) {
        const filtered = savedMovies.filter((movie: any) =>
          movie.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          movie.overview?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          movie.genre_ids?.some((id: number) => 
            getGenreName(id)?.toLowerCase().includes(searchQuery.toLowerCase())
          )
        );
        setFilteredMovies(filtered);
      } else {
        setFilteredMovies(savedMovies);
      }
    }
  }, [savedMovies, searchQuery]);

  // Helper function to get genre name from ID (you might want to create a proper genres mapping)
  const getGenreName = (genreId: number): string => {
    const genreMap: { [key: number]: string } = {
      28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy', 80: 'Crime',
      99: 'Documentary', 18: 'Drama', 10751: 'Family', 14: 'Fantasy', 36: 'History',
      27: 'Horror', 10402: 'Music', 9648: 'Mystery', 10749: 'Romance', 878: 'Science Fiction',
      10770: 'TV Movie', 53: 'Thriller', 10752: 'War', 37: 'Western'
    };
    return genreMap[genreId] || 'Unknown';
  };

  const handleRemoveMovie = async (movieId: string, movieTitle: string) => {
    Alert.alert(
      "Remove Movie",
      `Are you sure you want to remove "${movieTitle}" from your saved movies?`,
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            try {
              await removeSavedMovie(movieId);
              await refetchSavedMovies();
            } catch (error) {
              Alert.alert("Error", "Failed to remove movie. Please try again.");
            }
          }
        }
      ]
    );
  };

  const renderEmptyState = () => (
    <View className="flex-1 items-center justify-center mt-20">
      <Image 
        source={icons.save} 
        className="w-20 h-20 mb-6"
        tintColor="#A8B5DB"
      />
      <Text className="text-white text-xl font-bold mb-2">
        No Saved Movies
      </Text>
      <Text className="text-gray-400 text-center px-8 mb-8">
        Start saving your favorite movies to watch them later!
      </Text>
      <TouchableOpacity 
        onPress={() => router.push('/')}
        className="bg-secondary px-6 py-3 rounded-full"
      >
        <Text className="text-primary font-semibold">
          Browse Movies
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderSearchEmptyState = () => (
    <View className="flex-1 items-center justify-center mt-20">
      <Image 
        source={icons.search} 
        className="w-16 h-16 mb-4"
        tintColor="#A8B5DB"
      />
      <Text className="text-white text-lg font-bold mb-2">
        No Results Found
      </Text>
      <Text className="text-gray-400 text-center px-8">
        No saved movies match "{searchQuery}"
      </Text>
    </View>
  );

  const renderMovieStats = () => {
    if (!savedMovies || savedMovies.length === 0) return null;

    const totalMovies = savedMovies.length;
    const uniqueGenres = [...new Set(
      savedMovies.flatMap((movie: any) => 
        movie.genre_ids?.map((id: number) => getGenreName(id)) || []
      ).filter(Boolean)
    )];
    
    return (
      <View className="bg-black/20 rounded-xl p-4 mb-6 border border-gray-800">
        <Text className="text-white text-lg font-bold mb-3">
          Your Collection
        </Text>
        <View className="flex-row justify-between">
          <View className="items-center">
            <Text className="text-secondary text-2xl font-bold">
              {totalMovies}
            </Text>
            <Text className="text-gray-400 text-sm">
              {totalMovies === 1 ? 'Movie' : 'Movies'}
            </Text>
          </View>
          <View className="items-center">
            <Text className="text-secondary text-2xl font-bold">
              {uniqueGenres.length}
            </Text>
            <Text className="text-gray-400 text-sm">
              {uniqueGenres.length === 1 ? 'Genre' : 'Genres'}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View className="flex-1 bg-primary">
      <Image source={images.bg} className="w-full absolute" />

      <ScrollView 
        className="flex-1 px-5" 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={{ minHeight: '100%', paddingBottom: 100 }}
      >
        {/* Header */}
        <View className="flex-row items-center justify-between mt-20 mb-6">
          <View>
            <Text className="text-white text-2xl font-bold">
              Saved Movies
            </Text>
            <Text className="text-gray-400 text-sm mt-1">
              Your personal watchlist
            </Text>
          </View>
          <Image source={icons.logo} className="w-10 h-8" />
        </View>

        {savedMoviesLoading ? (
          <ActivityIndicator 
            size="large" 
            color="#0000ff" 
            className="mt-20 self-center"  
          />
        ) : savedMoviesError ? (
          <View className="flex-1 items-center justify-center mt-20">
            <Text className="text-red-500 text-center text-lg mb-4">
              Error loading saved movies
            </Text>
            <Text className="text-gray-400 text-center mb-6">
              {savedMoviesError?.message}
            </Text>
            <TouchableOpacity 
              onPress={() => refetchSavedMovies()}
              className="bg-secondary px-6 py-3 rounded-full"
            >
              <Text className="text-primary font-semibold">
                Try Again
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View className="flex-1">
            {savedMovies && savedMovies.length > 0 && (
              <>
                {/* Stats */}
                {renderMovieStats()}

                {/* Search Bar */}
                <SearchBar 
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  placeholder="Search your saved movies..."
                  showSearchIcon={true}
                />

                {/* Movies Grid */}
                <View className="mt-6">
                  <View className="flex-row items-center justify-between mb-4">
                    <Text className="text-white text-lg font-bold">
                      {searchQuery ? `Search Results (${filteredMovies.length})` : `All Movies (${savedMovies.length})`}
                    </Text>
                    {savedMovies.length > 1 && (
                      <TouchableOpacity>
                        <Text className="text-secondary text-sm">
                          Sort by Date
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>

                  {filteredMovies.length === 0 && searchQuery ? (
                    renderSearchEmptyState()
                  ) : (
                    <FlatList
                      data={filteredMovies}
                      renderItem={({ item }: { item: any }) => (
                        <View className="relative">
                          <MovieCard {...item} />
                          {/* Remove button */}
                          <TouchableOpacity
                            onPress={() => handleRemoveMovie(item.id, item.title)}
                            className="absolute top-2 right-2 bg-red-500 rounded-full p-2"
                          >
                            <Image 
                              source={icons.arrow || icons.arrow} 
                              className="w-3 h-3"
                              tintColor="white"
                            />
                          </TouchableOpacity>
                        </View>
                      )}
                      keyExtractor={(item: any, index: number) => `saved-${item.id}-${index}`}
                      numColumns={3}
                      columnWrapperStyle={{ 
                        justifyContent: 'flex-start',
                        gap: 20,
                        paddingRight: 5,
                        marginBottom: 10
                      }}
                      className="mt-2"
                      scrollEnabled={false}
                      showsVerticalScrollIndicator={false}
                    />
                  )}
                </View>
              </>
            )}

            {/* Empty State */}
            {(!savedMovies || savedMovies.length === 0) && !savedMoviesLoading && (
              renderEmptyState()
            )}
          </View>
        )}
      </ScrollView>

      {/* Floating Action Button for Quick Actions */}
      {savedMovies && savedMovies.length > 0 && (
        <TouchableOpacity
          onPress={() => router.push('/')}
          className="absolute bottom-24 right-5 bg-secondary w-14 h-14 rounded-full items-center justify-center shadow-lg"
        >
          <Image 
            source={icons.home} 
            className="w-6 h-6"
            tintColor="#151312"
          />
        </TouchableOpacity>
      )}
    </View>
  );
}