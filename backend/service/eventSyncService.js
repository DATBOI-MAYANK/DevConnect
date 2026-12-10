import { Events } from "../models/events.model.js";
import { ApiError } from "../utils/ApiError.js";
import { parseEventDates } from "../utils/dataHelper.js";


async function syncEvents() {
  try {
    let res = await fetch("https://developers.events/all-events.json")
    let rawData = await res.json()
    const currentDate = new Date();

    for (const rawEvent in rawData) {
      const { startDate, endDate } = parseEventDates(rawEvent.date)

      if (!startDate || startDate < currentDate) {
        continue;
      }
      const normalizedTags = Array.isArray(rawEvent.tags)
        ? rawEvent.tags
          .map((tag) => {
            if (typeof tag === "string") return tag.trim();
            if (tag && typeof tag === "object") {
              return String(tag.value ?? tag.name ?? tag.key ?? "").trim();
            }
            return "";
          })
          .filter(Boolean)
        : [];

      await Events.updateOne(
        { url: rawEvent.hyperlink },
        {
          title: rawEvent.name,
          url: rawEvent.hyperlink,
          startDate: startDate,
          endDate: endDate,
          location: {
            city: rawEvent.city,
            country: rawEvent.country,
            online: rawEvent.location?.toLowerCase().includes('online') || false
          },
          tags: normalizedTags || []
        },
        { upsert: true }
      )
    }
  } catch (err) {
    throw new ApiError(500, "Failed to sync events", err);
  }

}

export default syncEvents;
