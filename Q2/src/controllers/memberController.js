const User = require('../models/User');

/**
 * GET /api/members — Librarian/Admin list all members.
 */
async function listMembers(req, res, next) {
  try {
    const { status, q } = req.query;
    const filter = { role: 'member' };
    if (status && ['active', 'suspended'].includes(status)) filter.status = status;
    if (q) {
      const rx = new RegExp(q, 'i');
      filter.$or = [{ name: rx }, { email: rx }];
    }
    const members = await User.find(filter).sort({ createdAt: -1 });
    res.json({ count: members.length, members });
  } catch (err) { next(err); }
}

/**
 * PATCH /api/members/:id/status — Admin suspend / activate a member.
 * Body: { status: 'active' | 'suspended' }
 */
async function setMemberStatus(req, res, next) {
  try {
    const { status } = req.body;
    if (!['active', 'suspended'].includes(status)) {
      return res.status(400).json({ message: "status must be 'active' or 'suspended'" });
    }
    const member = await User.findById(req.params.id);
    if (!member) return res.status(404).json({ message: 'Member not found' });
    if (member.role !== 'member') {
      return res.status(400).json({ message: 'Only members can be suspended/activated' });
    }
    member.status = status;
    await member.save();
    res.json({ message: `Member ${status}`, member });
  } catch (err) { next(err); }
}

module.exports = { listMembers, setMemberStatus };
