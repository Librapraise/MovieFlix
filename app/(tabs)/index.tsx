import "@/app/global.css"
import { ActivityIndicator, FlatList, Image, ScrollView, Text, View } from "react-native";
import { images } from "../constants/images";
import { icons } from "../constants/icons";
import SearchBar from "@/components/SearchBar";
import { useRouter } from "expo-router";
import { fetchMovies } from "@/services/api";
import useFetch from "../../services/useFetch";
//@ts-ignore
import MovieCard from "@/components/MovieCard";
import { useEffect, useState } from "react";
import { getTrendingMovies } from "@/services/appwrite";
import TrendingCard from "@/components/TrendingCard";
 
export default function Index() {

  const router = useRouter();

  //const [ searchQuery, setSearchQuery ] = useState('');

  const { 
    data: trendingMovies,
    loading: trendingMoviesLoading,
    error: trendingMoviesError,
  } = useFetch(getTrendingMovies);

  const {
    data: movies, 
    loading: moviesLoading, 
    error: moviesError, 
    refetch: loadingMovies,
    reset,
  } = useFetch(() => fetchMovies({
    query: "",
  }))

  // //fetching movies using specific characters and using debouncing by wrappping into a timeOutId function
  // useEffect(() => {
  //   const timeOutId = setTimeout(async () => {
  //     if (searchQuery.trim()) {
  //       await loadingMovies();
  //     } else {
  //       reset();
  //     }
  //   }, 500);

  //   return () => clearTimeout(timeOutId); 
  // }, [searchQuery]);

  return (
    <View className="flex-1 bg-primary">
      <Image source={images.bg} className="w-full absolute" />

      <ScrollView 
        className="flex-1 px-5" 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={{ minHeight: '100%', paddingBottom: 10 }}
      >
        <Image source={icons.logo} className="w-12 h-10 mt-20 mb-5 mx-auto" />

        { moviesLoading || trendingMoviesLoading ? (
          <ActivityIndicator 
            size="large" 
            color="#0000ff" 
            className="mt-10 self-center"  
          />
          ) : moviesError || trendingMoviesError ? (
          <Text className="text-red-500 text-center mt-10">
            Error: {moviesError?.message || trendingMoviesError?.message}
          </Text>
          ) : (
          <View className="flex-1 mt-5">
            <SearchBar 
              onPress={() => router.push('/search')}
              //value={searchQuery}
              //onChangeText={(text:string) => setSearchQuery(text)}
              placeholder="Search for movies, series, and more..."
            />

            { trendingMovies && (
              <View className="mt-10">
                <Text className="text-white text-lg font-bold mb-3">
                  Trending Movies
                </Text>

                <FlatList 
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  className="mt-3 mb-4"
                  data={trendingMovies}
                  renderItem={({ item, index }) => (
                    <TrendingCard movie={item} index={index} />
                  )}
                  keyExtractor={(item, index) => `trending-${item.movie_id}-${index}`}
                  contentContainerStyle={{ gap: 26 }}
                  ItemSeparatorComponent={() => <View className="w-4" />}
                />
              </View >
            )}

            <>
              <Text className="text-white text-lg font-bold mt-5 mb-3">
                Latest Movies
              </Text>

              <FlatList
                data={movies}
                renderItem={({ item }) => (
                  <MovieCard {...item} />
                )}
                keyExtractor={(item, index) => `latest-${item.id}-${index}`}
                numColumns={3}
                columnWrapperStyle={{ 
                  justifyContent: 'flex-start',
                  gap: 20,
                  paddingRight: 5,
                  marginBottom: 10
                }}
                className="mt-2 pb-32"
                scrollEnabled={false}
              />
            </>
          </View>
        )}  

      </ScrollView>
    </View>

  );
}