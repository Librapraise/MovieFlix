import { ActivityIndicator, FlatList, Image, StyleSheet, Text, View } from 'react-native'
import React, { useEffect, useState } from 'react'
import { images } from '../constants/images';
import MovieCard from '@/components/MovieCard';
import { fetchMovies } from '@/services/api';
import useFetch from '@/services/useFetch';
import { useRouter } from 'expo-router';
import { icons } from '../constants/icons';
import SearchBar from '@/components/SearchBar';
import { updateSearchCount } from '@/services/appwrite';

const Search = () => {

  const [ searchQuery, setSearchQuery ] = useState('');

  //fetching movies
  const {
    data: movies, 
    loading, 
    error,
    refetch: loadMovies,
    reset,
  } = useFetch(() => fetchMovies({
    query: searchQuery,
  }), false)

  //fetching movies using specific characters and using debouncing by wrappping into a timeOutId function
  useEffect(() => {

    const timeOutId = setTimeout(async () => {
      if (searchQuery.trim()) {
        await loadMovies();  
      } else {
        reset();
      }
    }, 500);

    return () => clearTimeout(timeOutId); 
  }, [searchQuery]);

  useEffect(() => {
    if (movies?.length > 0 && movies?.[0]) {
      updateSearchCount(searchQuery, movies[0]);
    }
  }, [movies]);


  return (
    <View className='flex-1 bg-primary'>
      <Image source={images.bg} className="flex-1 w-full z-0 absolute" resizeMode='cover' />

      <FlatList 
        data={movies} 
        renderItem={({ item }) => <MovieCard {...item}/>} 
        keyExtractor={(item) => item.id.toString()}
        numColumns={3}
        className='px-5'
        columnWrapperStyle={{
          justifyContent: "center",
          gap: 16,
          marginVertical: 16
        }}
        contentContainerStyle={{ paddingBottom: 100 }}
        ListHeaderComponent={
          <>
            <View className='w-full flex-row justify-center items-center mt-20'>
              <Image source={icons.logo} className='w-12 h-10' />
            </View>

            <View className='my-5'>
              <SearchBar 
                placeholder='Search movies...'
                value={searchQuery}
                onChangeText={(text: string) => setSearchQuery(text)} 
              />
            </View>

            { loading && (
              <ActivityIndicator size="large" color="#0000ff" className='my-3'/>
            )}

            { error && (
              <Text className="text-red-500 text-center mt-10">
                Error: {error?.message}
              </Text>
            )}

            { !loading && !error && searchQuery.trim() && movies?.length > 0 && (
              <Text className='text-xl text-white font-bold'>
                Search results for {' '}
                <Text className='text-accent'>{ searchQuery }</Text>
              </Text>
            )}
          </>
        }

        ListEmptyComponent={
          !loading && !error ? (
            <View className='mt-10 px-5'>
              <Text className='text-center text-gray-500'>
                {searchQuery.trim() ? 'no movies found' : 'Search for a movie'}
              </Text>
            </View>
          ) : null
        }
      />
    </View>
  )
}

export default Search;
