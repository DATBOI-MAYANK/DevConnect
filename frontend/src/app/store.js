import { configureStore } from "@reduxjs/toolkit";
import isLoggedInReducer from "../slices/IsLoggedIn/loginSlice.js";
import postReducer from "../slices/PostSlice/postSlice.js";
import followReducer from "../slices/FollowSlice/followSlice..js";

export default configureStore({
  reducer: {
    login: isLoggedInReducer,
    posts: postReducer,
    follow: followReducer,
  },
});
