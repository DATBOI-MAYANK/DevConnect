import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../assets/api/axiosSetup.js";


export const fetchExploreEvents = createAsyncThunk(
    "events/fetchExplore",
    async (params = {}, { rejectWithValue }) => {
        try {
            const { data } = await api.get("/events", { params });
            return data
        } catch (err) {
            return rejectWithValue(err.response?.data?.message) || "Failed to load events."
        }
    }
);

export const fetchSidebarEvents = createAsyncThunk(
    "events/sidebarEvents",
    async (_, { rejectWithValue }) => {
        try {
            const { data } = await api.get("/events", { params: { limit: 5, page: 1 } });
            return data.events;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message) || "Failed to load  sidebar events."
        }
    }
);

export const fetchEventById = createAsyncThunk(
    "events/fetchById",
    async (eventId, { rejectWithValue }) => {
        try {
            const { data } = await api.get(`/events/${eventId}`);
            return data.event || data;
        } catch (err) {
            return rejectWithValue(err.response?.data?.message) || "Failed to fetch event."

        }
    }
);

const initialState = {
    sidebarEvents: [],
    exploreEvents: [],
    pagination: {
        total: 0,
        page: 1,
        limit: 20,
        totalPages: 1,
    },
    filters: {
        search: "",
        tag: "",
        city: "",
        week: false,
    },
    selectedEvent: null,
    status: {
        sidebar: "idle",
        explore: "idle",
        detail: "idle",
    },
    error: null,
};

const eventsSlice = createSlice({
    name: "events",
    initialState,
    reducers: {
        setFilters(state, action) {
            state.filters = { ...state.filters, ...action.payload };
            state.pagination.page = 1;
        },
        setPage(state, action) {
            state.pagination.page = action.payload
        },
        selectEventFromCache(state, action) {
            state.selectedEvent = action.payload;
        },
        clearFilters(state, action) {
            state.filters = initialState.filters;
            state.pagination.page = 1;
        }
    },
    extraReducers: (builder) => {
        builder
            // Sidebar
            .addCase(fetchSidebarEvents.pending, (state) => {
                state.status.sidebar = "loading";
            })
            .addCase(fetchSidebarEvents.fulfilled, (state, action) => {
                state.status.sidebar = "succeeded";
                state.sidebarEvents = action.payload;
            })
            .addCase(fetchSidebarEvents.rejected, (state, action) => {
                state.status.sidebar = "failed";
                state.error = action.payload;
            })

            // Explore
            .addCase(fetchExploreEvents.pending, (state) => {
                state.status.explore = "loading";
                state.error = null;
            })
            .addCase(fetchExploreEvents.fulfilled, (state, action) => {
                state.status.explore = "succeeded";
                state.exploreEvents = action.payload.events;
                state.pagination = action.payload.pagination;
            })
            .addCase(fetchExploreEvents.rejected, (state, action) => {
                state.status.explore = "failed";
                state.error = action.payload;
            })

            // Single Event Detail
            .addCase(fetchEventById.pending, (state) => {
                state.status.detail = "loading";
            })
            .addCase(fetchEventById.fulfilled, (state, action) => {
                state.status.detail = "succeeded";
                state.selectedEvent = action.payload;
            })
            .addCase(fetchEventById.rejected, (state, action) => {
                state.status.detail = "failed";
                state.error = action.payload;
            });
    },
}
);

export const {
    setFilters,
    setPage,
    selectEventFromCache,
    clearFilters
} = eventsSlice.actions;

export default eventsSlice.reducer;