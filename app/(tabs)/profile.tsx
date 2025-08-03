import "@/app/global.css"
import { ActivityIndicator, Image, ScrollView, Text, View, TouchableOpacity, Alert } from "react-native";
import { images } from "../constants/images";
import { icons } from "../constants/icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { getSavedMoviesCount, clearAllSavedMovies } from "@/services/appwrite";
import { Account } from 'react-native-appwrite';
import useFetch from "../../services/useFetch";

// Assuming you have client setup in your appwrite config
import { Client } from 'react-native-appwrite';

const projectId = process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID!;

const client = new Client()
    .setEndpoint('https://cloud.appwrite.io/v1')
    .setProject(projectId);

const account = new Account(client);

interface UserProfile {
  $id: string;
  name: string;
  email: string;
  $createdAt: string;
  prefs?: any;
}

export default function Profile() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [savedMoviesCount, setSavedMoviesCount] = useState(0);
  const [loading, setLoading] = useState(true);

  // Fetch user data on component mount
  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      
      // Get current user
      const currentUser = await account.get();
      setUser(currentUser);
      
      // Get saved movies count
      const count = await getSavedMoviesCount();
      setSavedMoviesCount(count);
      
    } catch (error) {
      console.error('Error fetching user data:', error);
      // User might not be logged in
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            try {
              await account.deleteSession('current');
              // Navigate to login or home
              router.replace('/');
            } catch (error) {
              Alert.alert("Error", "Failed to logout. Please try again.");
            }
          }
        }
      ]
    );
  };

  const handleClearSavedMovies = () => {
    Alert.alert(
      "Clear All Saved Movies",
      "This will permanently remove all your saved movies. This action cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Clear All",
          style: "destructive",
          onPress: async () => {
            try {
              await clearAllSavedMovies();
              setSavedMoviesCount(0);
              Alert.alert("Success", "All saved movies have been cleared.");
            } catch (error) {
              Alert.alert("Error", "Failed to clear saved movies. Please try again.");
            }
          }
        }
      ]
    );
  };

  const getInitials = (name: string): string => {
    return name
      .split(' ')
      .map(word => word.charAt(0).toUpperCase())
      .join('')
      .substring(0, 2);
  };

  const formatJoinDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long' 
    });
  };

  if (loading) {
    return (
      <View className="flex-1 bg-primary">
        <Image source={images.bg} className="w-full absolute" />
        <ActivityIndicator 
          size="large" 
          color="#0000ff" 
          className="flex-1 self-center"  
        />
      </View>
    );
  }

  if (!user) {
    return (
      <View className="flex-1 bg-primary">
        <Image source={images.bg} className="w-full absolute" />
        <View className="flex-1 items-center justify-center px-8">
          <Image 
            source={icons.person} 
            className="w-20 h-20 mb-6"
            tintColor="#A8B5DB"
          />
          <Text className="text-white text-xl font-bold mb-2">
            Not Logged In
          </Text>
          <Text className="text-gray-400 text-center mb-8">
            Please log in to view your profile and saved movies
          </Text>
          <TouchableOpacity 
            onPress={() => router.push('/')}
            className="bg-secondary px-6 py-3 rounded-full"
          >
            <Text className="text-primary font-semibold">
              Go to Home
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-primary">
      <Image source={images.bg} className="w-full absolute" />

      <ScrollView 
        className="flex-1 px-5" 
        showsVerticalScrollIndicator={false} 
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        {/* Header */}
        <View className="flex-row items-center justify-between mt-20 mb-8">
          <Text className="text-white text-2xl font-bold">
            Profile
          </Text>
          <Image source={icons.logo} className="w-10 h-8" />
        </View>

        {/* Profile Card */}
        <View className="bg-black/20 rounded-xl p-6 mb-6 border border-gray-800">
          <View className="items-center mb-6">
            {/* Profile Avatar */}
            <View className="w-24 h-24 bg-secondary rounded-full items-center justify-center mb-4">
              <Text className="text-primary text-2xl font-bold">
                {getInitials(user.name)}
              </Text>
            </View>
            
            <Text className="text-white text-xl font-bold mb-1">
              {user.name}
            </Text>
            <Text className="text-gray-400 text-sm">
              {user.email}
            </Text>
          </View>

          {/* User Stats */}
          <View className="flex-row justify-around border-t border-gray-700 pt-4">
            <View className="items-center">
              <Text className="text-secondary text-2xl font-bold">
                {savedMoviesCount}
              </Text>
              <Text className="text-gray-400 text-sm">
                Saved Movies
              </Text>
            </View>
            <View className="items-center">
              <Text className="text-secondary text-2xl font-bold">
                {formatJoinDate(user.$createdAt).split(' ')[1]}
              </Text>
              <Text className="text-gray-400 text-sm">
                Member Since
              </Text>
            </View>
          </View>
        </View>

        {/* Quick Actions */}
        <View className="mb-6">
          <Text className="text-white text-lg font-bold mb-4">
            Quick Actions
          </Text>
          
          <TouchableOpacity 
            onPress={() => router.push('/saved')}
            className="bg-black/20 rounded-xl p-4 mb-3 border border-gray-800 flex-row items-center justify-between"
          >
            <View className="flex-row items-center">
              <Image 
                source={icons.save} 
                className="w-6 h-6 mr-4"
                tintColor="#A8B5DB"
              />
              <View>
                <Text className="text-white font-semibold">
                  Saved Movies
                </Text>
                <Text className="text-gray-400 text-sm">
                  View your watchlist
                </Text>
              </View>
            </View>
            <Image 
              source={icons.search} 
              className="w-4 h-4"
              tintColor="#A8B5DB"
              style={{ transform: [{ rotate: '180deg' }] }}
            />
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={() => router.push('/search')}
            className="bg-black/20 rounded-xl p-4 mb-3 border border-gray-800 flex-row items-center justify-between"
          >
            <View className="flex-row items-center">
              <Image 
                source={icons.search} 
                className="w-6 h-6 mr-4"
                tintColor="#A8B5DB"
              />
              <View>
                <Text className="text-white font-semibold">
                  Search Movies
                </Text>
                <Text className="text-gray-400 text-sm">
                  Discover new content
                </Text>
              </View>
            </View>
            <Image 
              source={icons.search} 
              className="w-4 h-4"
              tintColor="#A8B5DB"
              style={{ transform: [{ rotate: '180deg' }] }}
            />
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={() => router.push('/')}
            className="bg-black/20 rounded-xl p-4 border border-gray-800 flex-row items-center justify-between"
          >
            <View className="flex-row items-center">
              <Image 
                source={icons.home} 
                className="w-6 h-6 mr-4"
                tintColor="#A8B5DB"
              />
              <View>
                <Text className="text-white font-semibold">
                  Browse Movies
                </Text>
                <Text className="text-gray-400 text-sm">
                  Explore trending content
                </Text>
              </View>
            </View>
            <Image 
              source={icons.search} 
              className="w-4 h-4"
              tintColor="#A8B5DB"
              style={{ transform: [{ rotate: '180deg' }] }}
            />
          </TouchableOpacity>
        </View>

        {/* Account Settings */}
        <View className="mb-6">
          <Text className="text-white text-lg font-bold mb-4">
            Account Settings
          </Text>

          {savedMoviesCount > 0 && (
            <TouchableOpacity 
              onPress={handleClearSavedMovies}
              className="bg-red-500/10 rounded-xl p-4 mb-3 border border-red-500/20 flex-row items-center justify-between"
            >
              <View className="flex-row items-center">
                <Image 
                  source={icons.arrow || icons.arrow} 
                  className="w-6 h-6 mr-4"
                  tintColor="#EF4444"
                />
                <View>
                  <Text className="text-red-400 font-semibold">
                    Clear Saved Movies
                  </Text>
                  <Text className="text-red-300/70 text-sm">
                    Remove all saved movies
                  </Text>
                </View>
              </View>
            </TouchableOpacity>
          )}

          <TouchableOpacity 
            onPress={handleLogout}
            className="bg-red-500/10 rounded-xl p-4 border border-red-500/20 flex-row items-center justify-between"
          >
            <View className="flex-row items-center">
              <Image 
                source={icons.person} 
                className="w-6 h-6 mr-4"
                tintColor="#EF4444"
              />
              <View>
                <Text className="text-red-400 font-semibold">
                  Logout
                </Text>
                <Text className="text-red-300/70 text-sm">
                  Sign out of your account
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* App Info */}
        <View className="bg-black/10 rounded-xl p-4 border border-gray-800/50">
          <Text className="text-gray-400 text-sm text-center">
            Movie App v1.0.0
          </Text>
          <Text className="text-gray-500 text-xs text-center mt-1">
            Powered by TMDB API
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}