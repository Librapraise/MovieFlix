import { View, Text, TouchableOpacity, Image } from 'react-native'
import React from 'react'
import { Link } from 'expo-router';
import { icons } from '@/app/constants/icons';


const MovieCard = ({ id, poster_path, title, vote_average, release_date}: Movie) => {
  return (
    <Link href={`/movies/${id}`} asChild>
        <TouchableOpacity className='w-32 mb-5'>
            <View className='w-full h-52 rounded-lg overflow-hidden'>
                <Image 
                    source={{ uri: `https://image.tmdb.org/t/p/w500${poster_path}` }}
                    className='w-full h-full'
                    resizeMode='cover'
                />
            </View>
            <Text className='text-white text-sm font-semibold mt-2' numberOfLines={1}>{title}</Text>
            <View className='flex-row items-center mt-1'>
                <Image 
                    source={icons.star}
                    className='w-4 h-4 mr-1'
                    resizeMode='contain'
                />
                <Text className='text-white text-xs font-bold'>{Math.round(vote_average / 2)}</Text>   
            </View>

            <View className='flex-row items-center justify-between mt-1'>
                <Text className='text-white text-xs'>{new Date(release_date).getFullYear()}</Text>  
                {/*<Text className='text-light-300 text-xs font-medium uppercase'>Movie</Text>*/}
            </View>

        </TouchableOpacity>


    </Link>
  )
}

export default MovieCard;