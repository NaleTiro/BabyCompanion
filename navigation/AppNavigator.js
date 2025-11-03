import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

// Import screens
import WelcomeScreen from '../screens/WelcomeScreen';
import Login from '../auth/Login';
import SignUp from '../auth/SignUp';
import Dashboard from '../screens/Dashboard';
import Feeding from '../screens/Feeding';
import Sleep from '../screens/Sleep';
import Moments from '../screens/Moments';
import Appointments from '../screens/Appointments';
import Chat from '../screens/Chat';
import Profile from '../screens/Profile';
import Community from '../screens/Community';
import AddBaby from '../screens/AddBaby';
import Favorites from '../screens/Favorites';
import Stats from '../screens/Stats';
import Shop from '../screens/Shop';
import Notifications from '../screens/Notifications';
import Settings from '../screens/Settings';

const Stack = createStackNavigator();

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: '#F5E6D3' }
        }}
      >
        <Stack.Screen 
          name="Welcome" 
          component={WelcomeScreen}
        />
        <Stack.Screen 
          name="Login" 
          component={Login}
        />
        <Stack.Screen 
          name="SignUp" 
          component={SignUp}
        />
        <Stack.Screen 
          name="Dashboard" 
          component={Dashboard}
        />
        <Stack.Screen 
          name="Feeding" 
          component={Feeding}
        />
        <Stack.Screen 
          name="Sleep" 
          component={Sleep}
        />
        <Stack.Screen 
          name="Moments" 
          component={Moments}
        />
        <Stack.Screen 
          name="Appointments" 
          component={Appointments}
        />
        <Stack.Screen 
          name="Chat" 
          component={Chat}
        />
        <Stack.Screen 
          name="Profile" 
          component={Profile}
        />
        <Stack.Screen 
          name="Community" 
          component={Community}
        />
        <Stack.Screen 
          name="AddBaby" 
          component={AddBaby}
        />
        <Stack.Screen 
          name="Favorites" 
          component={Favorites}
        />
        <Stack.Screen 
          name="Stats" 
          component={Stats}
        />
        <Stack.Screen 
          name="Shop" 
          component={Shop}
        />
        <Stack.Screen 
          name="Notifications" 
          component={Notifications}
        />
        <Stack.Screen 
          name="Settings" 
          component={Settings}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
