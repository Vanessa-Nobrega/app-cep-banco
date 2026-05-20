import Constants from 'expo-constants';

const host = Constants.expoConfig.hostUri.split(':')[0];
const API_URL = `http://${host}:3000`;

export { API_URL };