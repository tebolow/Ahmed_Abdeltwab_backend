const Social = require('../models/social');
const msgs = require('../utilities/responseMessages');
const { triggerRebuild } = require('../utilities/triggerRebuild');

const addSocial = async (req, res) => {
    try {
        const created = await Social.create(req.body);
        await triggerRebuild();
        res.status(201).json({
            msg: msgs.SUCESS,
            data: created
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            msg: msgs.FAIL,
            error: error.message || 'Failed to add social link'
        });
    }
};

const getSocials = async (req, res) => {
    try {
        const socials = await Social.find();
        if (req.query.fresh === '1') {
            res.setHeader('Cache-Control', 'no-store');
        } else {
            res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=600');
        }
        res.status(200).json({
            msg: msgs.SUCESS,
            data: socials
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            msg: msgs.FAIL,
            error: 'Failed to fetch social links'
        });
    }
};

const updateSocial = async (req, res) => {
    try {
        const updated = await Social.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!updated) {
            return res.status(404).json({
                msg: msgs.FAIL,
                error: 'Social link not found'
            });
        }
        await triggerRebuild();
        res.status(200).json({
            msg: msgs.SUCESS,
            data: updated
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            msg: msgs.FAIL,
            error: error.message || 'Failed to update social link'
        });
    }
};

const deleteSocial = async (req, res) => {
    try {
        const deleted = await Social.findByIdAndDelete(req.params.id);
        if (!deleted) {
            return res.status(404).json({
                msg: msgs.FAIL,
                error: 'Social link not found'
            });
        }
        await triggerRebuild();
        res.status(200).json({
            msg: msgs.SUCESS,
            data: deleted
        });
    } catch (error) {
        console.log(error);
        res.status(500).json({
            msg: msgs.FAIL,
            error: 'Failed to delete social link'
        });
    }
};

module.exports = {
    addSocial,
    getSocials,
    updateSocial,
    deleteSocial
};
