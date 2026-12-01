function filterQuery(req, res, next) {
    try {
        const { tId, uId, tags, pId, status, search } = req.query;
        let query = {};
        if (search) {
            const searchTerm = search.trim();
            const searchRegex = { $regex: searchTerm, $options: "i" };
            query.$or = [
                { name: searchRegex },
                { "project.name": searchRegex },
                { "team.name": searchRegex }
            ]
        }
        if (tId) query.team = tId.trim();
        if (pId) query.project = pId.trim();
        if (uId) query.owners = { $in: uId.trim() };
        if (tags) query.tags = { $in: Array.isArray(tags) ? tags : [tags] };
        if (status) query.status = status.trim().toLowerCase();
        req.filterQueries = query;
        next();
    } catch (error) {
        res.status(400).json({ error: "Invalid filter query." });
    }
}
export default filterQuery;
