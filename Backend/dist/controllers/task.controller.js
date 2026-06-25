import prisma from '../config/db.js';
export const createTask = async (req, res) => {
    try {
        const { title, description, priority, assigneeId, dueDate } = req.body;
        if (!title || !description) {
            res.status(400).json({ error: 'Title and description are required' });
            return;
        }
        if (!req.user) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        const task = await prisma.task.create({
            data: {
                title,
                description,
                priority: priority || 'MEDIUM',
                status: 'TODO',
                dueDate: dueDate ? new Date(dueDate) : null,
                creatorId: req.user.id,
                assigneeId: assigneeId ? parseInt(assigneeId) : null,
            },
            include: {
                creator: {
                    select: {
                        id: true,
                        username: true,
                    },
                },
                assignee: {
                    select: {
                        id: true,
                        username: true,
                    },
                },
            },
        });
        res.status(201).json({
            message: 'Task created successfully',
            task,
        });
    }
    catch (error) {
        console.error('Create task error:', error);
        res.status(500).json({ error: 'Something went wrong while creating the task' });
    }
};
export const getTasks = async (req, res) => {
    try {
        const tasks = await prisma.task.findMany({
            include: {
                creator: {
                    select: {
                        id: true,
                        username: true,
                    },
                },
                assignee: {
                    select: {
                        id: true,
                        username: true,
                    },
                },
                _count: {
                    select: { comments: true }
                }
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
        res.json({ tasks });
    }
    catch (error) {
        console.error('Get tasks error:', error);
        res.status(500).json({ error: 'Something went wrong while fetching tasks' });
    }
};
export const getTaskById = async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            res.status(400).json({ error: 'Invalid task ID' });
            return;
        }
        const task = await prisma.task.findUnique({
            where: { id },
            include: {
                creator: {
                    select: {
                        id: true,
                        username: true,
                        email: true,
                    },
                },
                assignee: {
                    select: {
                        id: true,
                        username: true,
                        email: true,
                    },
                },
                comments: {
                    include: {
                        author: {
                            select: {
                                id: true,
                                username: true,
                            },
                        },
                    },
                    orderBy: {
                        createdAt: 'asc',
                    },
                },
            },
        });
        if (!task) {
            res.status(404).json({ error: 'Task not found' });
            return;
        }
        res.json({ task });
    }
    catch (error) {
        console.error('Get task by id error:', error);
        res.status(500).json({ error: 'Something went wrong while fetching the task' });
    }
};
export const updateTask = async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const { title, description, status, priority, assigneeId, dueDate } = req.body;
        if (isNaN(id)) {
            res.status(400).json({ error: 'Invalid task ID' });
            return;
        }
        if (!req.user) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        const task = await prisma.task.findUnique({
            where: { id },
        });
        if (!task) {
            res.status(404).json({ error: 'Task not found' });
            return;
        }
        // Permission Check:
        // If updating core fields (title, description, due date, priority), only the creator can do it.
        // If only updating status or assignee, any logged-in user can do it to facilitate collaboration.
        const isCreator = task.creatorId === req.user.id;
        const isStatusOrAssigneeOnlyUpdate = title === undefined &&
            description === undefined &&
            dueDate === undefined &&
            priority === undefined;
        if (!isCreator && !isStatusOrAssigneeOnlyUpdate) {
            res.status(403).json({ error: 'Forbidden: Only the task creator can update core details' });
            return;
        }
        const updatedTask = await prisma.task.update({
            where: { id },
            data: {
                title: title !== undefined ? title : task.title,
                description: description !== undefined ? description : task.description,
                status: status !== undefined ? status : task.status,
                priority: priority !== undefined ? priority : task.priority,
                dueDate: dueDate !== undefined ? (dueDate ? new Date(dueDate) : null) : task.dueDate,
                assigneeId: assigneeId !== undefined ? (assigneeId ? parseInt(assigneeId) : null) : task.assigneeId,
            },
            include: {
                creator: {
                    select: {
                        id: true,
                        username: true,
                    },
                },
                assignee: {
                    select: {
                        id: true,
                        username: true,
                    },
                },
            },
        });
        res.json({
            message: 'Task updated successfully',
            task: updatedTask,
        });
    }
    catch (error) {
        console.error('Update task error:', error);
        res.status(500).json({ error: 'Something went wrong while updating the task' });
    }
};
export const deleteTask = async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        if (isNaN(id)) {
            res.status(400).json({ error: 'Invalid task ID' });
            return;
        }
        if (!req.user) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        const task = await prisma.task.findUnique({
            where: { id },
        });
        if (!task) {
            res.status(404).json({ error: 'Task not found' });
            return;
        }
        if (task.creatorId !== req.user.id) {
            res.status(403).json({ error: 'Forbidden: Only the creator can delete this task' });
            return;
        }
        await prisma.task.delete({
            where: { id },
        });
        res.json({ message: 'Task deleted successfully' });
    }
    catch (error) {
        console.error('Delete task error:', error);
        res.status(500).json({ error: 'Something went wrong while deleting the task' });
    }
};
export const createComment = async (req, res) => {
    try {
        const taskId = parseInt(req.params.id);
        const { content } = req.body;
        if (isNaN(taskId)) {
            res.status(400).json({ error: 'Invalid task ID' });
            return;
        }
        if (!content || !content.trim()) {
            res.status(400).json({ error: 'Comment content is required' });
            return;
        }
        if (!req.user) {
            res.status(401).json({ error: 'Unauthorized' });
            return;
        }
        const task = await prisma.task.findUnique({ where: { id: taskId } });
        if (!task) {
            res.status(404).json({ error: 'Task not found' });
            return;
        }
        const comment = await prisma.comment.create({
            data: {
                content: content.trim(),
                taskId,
                authorId: req.user.id,
            },
            include: {
                author: {
                    select: {
                        id: true,
                        username: true,
                    },
                },
            },
        });
        res.status(201).json({
            message: 'Comment added successfully',
            comment,
        });
    }
    catch (error) {
        console.error('Create comment error:', error);
        res.status(500).json({ error: 'Something went wrong while adding the comment' });
    }
};
