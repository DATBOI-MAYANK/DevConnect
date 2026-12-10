import { Events } from '../models/events.model.js'
import { ApiError } from '../utils/ApiError.js';
import { ApiResponse } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js'


function escapeRegex(text) {
    return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const getEvents = asyncHandler(async (req, res) => {
    try {

        const { tag, city, search, week, page = 1, limit = 20 } = req.query;

        const now = new Date();


        const filter = { startDate: { $gte: now } };

        if (week === 'true') {
            const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
            filter.startDate.$lte = nextWeek;
        }

        if (tag && tag.trim()) {
            filter.tags = new RegExp(`^${escapeRegex(tag.trim())}$`, 'i');
        }

        if (city && city.trim()) {
            filter['location.city'] = new RegExp(escapeRegex(city.trim()), 'i');
        }

        if (search && search.trim()) {
            filter.title = new RegExp(escapeRegex(search.trim()), 'i');
        }

        const pageNum = Math.max(1, parseInt(page, 10) || 1);
        const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));
        const skip = (pageNum - 1) * limitNum;


        const [events, total] = await Promise.all([
            Events.find(filter).sort({ startDate: 1 }).skip(skip).limit(limitNum).lean(),
            Events.countDocuments(filter),
        ]);

        return res.status(200).json( new ApiResponse(200, {
            events,
            pagination: {
                total,
                page: pageNum,
                limit: limitNum,
                totalPages: Math.ceil(total / limitNum),
            },
        }));

    } catch (err) {
        console.error("getEvents error:", err);
        throw new ApiError(500, "Could not load events.")
    }
})

export {getEvents}