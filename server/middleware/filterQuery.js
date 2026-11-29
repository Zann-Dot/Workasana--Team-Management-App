function filterQuery(req, res, next) {
    try {
        const { team, owner, tags, project, status, search } = req.query;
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
        if (tags) query.tags = { $in: Array.isArray(tags) ? tags : [tags] };
        if (team) query.team = team.trim();
        if (owner) query.owners = { $in: owner.trim() };
        if (status) query.status = status.trim().toLowerCase();
        if (project) query.project = project.trim();
        req.filterQueries = query;
        next();
    } catch (error) {
        res.status(400).json({ error: "Invalid filter query." });
    }
}
export default filterQuery;
