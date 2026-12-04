const Portfolio = require('../models/Portfolio');
const Project = require('../models/Project');

const SKILL_CATEGORIES = new Set(['Frontend', 'Backend', 'Database', 'Tools', 'Other']);

const normalizeTechStack = (techStack) => {
    const entries = Array.isArray(techStack)
        ? techStack
        : typeof techStack === 'string'
          ? techStack.split(',')
          : [];
    const seen = new Set();

    return entries.reduce((normalized, entry) => {
        if (typeof entry !== 'string') return normalized;

        const name = entry.trim().replace(/\s+/g, ' ');
        const key = name.toLowerCase();
        if (!name || seen.has(key)) return normalized;

        seen.add(key);
        normalized.push(name);
        return normalized;
    }, []);
};

const normalizeSkills = (skills, projectSkills) => {
    const seen = new Set();
    const candidates = [
        ...(Array.isArray(skills) ? skills : []),
        ...projectSkills,
    ];

    return candidates.reduce((normalized, skill) => {
        const rawName = typeof skill === 'string' ? skill : skill?.name;
        if (typeof rawName !== 'string') return normalized;

        const name = rawName.trim().replace(/\s+/g, ' ');
        const key = name.toLowerCase();
        if (!name || seen.has(key)) return normalized;

        seen.add(key);
        normalized.push({
            name,
            category: SKILL_CATEGORIES.has(skill?.category) ? skill.category : 'Other',
        });
        return normalized;
    }, []);
};

const isHttpUrl = (value) => {
    if (typeof value !== 'string' || !value.trim()) return false;

    try {
        return ['http:', 'https:'].includes(new URL(value.trim()).protocol);
    } catch {
        return false;
    }
};

exports.createSlug = (text = 'Portfolio') => {
    const slug = text.toString()
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

    const randomString = Math.floor(1000 + Math.random() * 9000);
    return slug + '-' + randomString;
}

exports.createPortfolio = async(req, res) => {
    try{
        const {
           fullName,
           roleTitle,
           location = '',
           githubUsername,
           writingStyle = 'Thoughtful and minimal',
           bio,
           headline = '',
           skills,
           socialLinks = {},
           themeConfig = {},
           seoMetadata = {},
           projects = [],
        } = req.body;

        if (!fullName?.trim() || !roleTitle?.trim() || !githubUsername?.trim() || !bio?.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Name, role, GitHub username, and About Me are required.',
            });
        }

        if (!Array.isArray(projects)) {
            return res.status(400).json({
                success: false,
                message: 'Projects must be an array.',
            });
        }

        const hasInvalidProjectUrl = projects.some((projectData) =>
            ['repoUrl', 'liveUrl'].some((field) => {
                const value = projectData?.[field];
                return value !== undefined && value !== null && value !== ''
                    && !isHttpUrl(value);
            }),
        );
        if (hasInvalidProjectUrl) {
            return res.status(400).json({
                success: false,
                message: 'Project links must be valid HTTP or HTTPS URLs.',
            });
        }

        const slug = exports.createSlug(fullName);
        const projectDocuments = projects
            .filter((projectData) => typeof projectData?.name === 'string' && projectData.name.trim())
            .map((projectData) => ({
                name: projectData.name.trim(),
                description: typeof projectData.description === 'string' ? projectData.description.trim() : '',
                optimizedDescription: projectData.optimizedDescription || '',
                techStack: normalizeTechStack(projectData.techStack),
                repoUrl: typeof projectData.repoUrl === 'string' ? projectData.repoUrl.trim() : '',
                liveUrl: typeof projectData.liveUrl === 'string' ? projectData.liveUrl.trim() : '',
                stars: Number.isFinite(projectData.stars) ? projectData.stars : 0,
            }));
        const normalizedSkills = normalizeSkills(
            skills,
            projectDocuments.flatMap((projectData) => projectData.techStack),
        );

        const newPortfolio = new Portfolio({
           fullName: fullName.trim(),
           slug,
           roleTitle: roleTitle.trim(),
           location: location.trim(),
           githubUsername: githubUsername.trim(),
           writingStyle,
           bio: bio.trim(),
           headline,
           skills: normalizedSkills,
           socialLinks,
           themeConfig,
           seoMetadata,
           projects: [],
        })

        const savedProjects = projectDocuments.length
            ? await Project.insertMany(projectDocuments.map((projectData) => ({
                ...projectData,
                techStack: projectData.techStack.join(', '),
                portfolioId: newPortfolio._id,
            })))
            : [];
        newPortfolio.projects = savedProjects.map((projectData) => projectData._id);
        await newPortfolio.save();
        const portfolioData = newPortfolio.toObject();
        portfolioData.projects = savedProjects;

        return res.status(201).json({
            success: true,
            data: portfolioData,
        });
    } catch (error) {
        console.error('Error creating portfolio:', error);
        return res.status(500).json({
            success: false,
            message: 'Could not build the portfolio.',
        });
    }
}



exports.updatePortfolio = async(req, res) => {
    try {
        const { slug } = req.params;

        const updatedPortfolio = await Portfolio.findOneAndUpdate(
            { slug },
            req.body,
            { new: true, runValidators: true },
        ).populate('projects');
        if (!updatedPortfolio) {
            return res.status(404).json({ message: 'Portfolio not found' });
        }
        res.status(200).json({ message: 'Portfolio updated successfully', portfolio: updatedPortfolio });
    } catch (error) {
        console.error('Error updating portfolio:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}

exports.getPortfolioBySlug = async(req, res) => {
    try {
        const { slug } = req.params;

        const foundPortfolio = await Portfolio.findOne({ slug }).populate('projects');

        if (!foundPortfolio) {
            return res.status(404).json({
                success: false,
                message: 'Portfolio not found.',
            })
        }
        return res.status(200).json({
            success: true,
            data: foundPortfolio,
        });
    } catch (error) {
        console.error('Error fetching portfolio:', error);
        return res.status(500).json({
            success: false,
            message: 'Could not load the portfolio.',
        });
    }
}

exports.deletePortfolio = async(req, res) => {
    try {
        const { slug } = req.params;

        const portfolio = await Portfolio.findOne({ slug });
        if (!portfolio) {
            return res.status(404).json({ message: 'Portfolio not found' });
        }

        await Project.deleteMany({ portfolioId: portfolio._id });
        const deletedPortfolio = await Portfolio.findOneAndDelete({ _id: portfolio._id });
        res.status(200).json({ message: 'Portfolio deleted successfully', portfolio: deletedPortfolio });
    } catch (error) {
        console.error('Error deleting portfolio:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
}
