import Link from "../models/link.js";
import { generateShortId } from "../uniqulink.js/generateShortId.js";
import History from "../models/history.js";
import { sendEmail } from "../service/email.js";
import QRCode from "qrcode";


export const createLink = async (req, res) => {
  try {
    const { originalUrl } = req.body;
    if (!/^https?:\/\//.test(originalUrl)) {
      return res.status(400).json({ message: "Invalid URL format" });
    }
    const shortId = generateShortId();
    const link = await Link.create({
      originalUrl,
      shortId,
      createdBy: req.user._id,
    });
    await History.create({
      linkId: link._id,
      userId: req.user._id,
      action: "CREATED",
      newData: {
        originalUrl: link.originalUrl,
        shortId: link.shortId,
      },
    });
const userEmail = req.user.email;
   const subject = "New Short Link Created";
    const message = `Hi, You have successfully created a new short link on ShortURL.
                     Original URL: ${originalUrl}
                     Short URL: ${process.env.FRONTEND_URL||"http://localhost:3000"}/${shortId}
                     
                     Thank you for using ShortURL!`;
  await sendEmail(userEmail, subject, message);
    res.status(201).json({
      shortUrl: `/${shortId}`,
      link,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


export const redirectLink = async (req, res) => {
  try {
    const { id } = req.params;
    const link = await Link.findOne({ shortId:id });
    if (!link) {
      return res.status(404).json({ message: "Link not found" });
    }
    link.visitCount += 1;
    await link.save();
   await History.create({
  linkId: link._id,
  action: "VISITED",
  visitCount: link.visitCount,
  newData: {
    originalUrl: link.originalUrl,
    shortId: link.shortId,
  },
});
 return res.redirect(link.originalUrl);

    // return res.status(200).json({
    //   message: "Redirect URL fetched successfully",
    //   originalUrl: link.originalUrl,
    // });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};




export const getLinks = async (req, res) => {
  try {
    const links = await Link.find({ createdBy: req.user._id }).sort({ createdAt: -1 });
    res.json(links);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
export const updateLink = async (req, res) => {
  try {
    const { id } = req.params;
    const { originalUrl } = req.body;
    const existingLink = await Link.findOne({ _id: id, createdBy: req.user._id });
    if (!existingLink)
      return res.status(404).json({ message: "Link not found or unauthorized" });
    const previousData = {
      originalUrl: existingLink.originalUrl,
      shortId: existingLink.shortId,
    };
    existingLink.originalUrl = originalUrl;
    await existingLink.save();
    await History.create({
      linkId: existingLink._id,
      userId: req.user._id,
      action: "UPDATED",
      previousData,
      newData: {
        originalUrl: existingLink.originalUrl,
        shortId: existingLink.shortId,
      },
    });

    res.json(existingLink);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteLink = async (req, res) => {
  try {
    const { id } = req.params;
    const link = await Link.findOneAndDelete({
      _id: id,
      createdBy: req.user._id,
    });
    if (!link) return res.status(404).json({ message: "Link not found" });
    await History.create({
      linkId: link._id,
      userId: req.user._id,
      action: "DELETED",
      previousData: {
        originalUrl: link.originalUrl,
        shortId: link.shortId,
      },
    });

    res.json({ message: "Link deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
export const getHistory = async (req, res) => {
  try {
    const { limit } = req.params;
    let queryLimit = 0;
    if (limit === "5") queryLimit = 5;
    else if (limit === "15") queryLimit = 15;
    else queryLimit = 0; 
       const userLinks = await Link.find({ createdBy: req.user._id }).select("_id");
        if (!userLinks || userLinks.length === 0) {
      return res.status(200).json([]);
    }
   const linkIds = userLinks.map(link => link._id);
    const historyData = await History.find({userId: req.user._id})
      .sort({ createdAt: -1 }) 
      .limit(queryLimit || 0);

       const visitedHistory = await History.find({
      linkId: { $in: linkIds },
      action: "VISITED",
    })
      .sort({ createdAt: -1 })
      .limit(queryLimit || 0)
const combinedHistory = [...historyData, ...visitedHistory].sort((a, b) => b.createdAt - a.createdAt);

    res.status(200).json(combinedHistory);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
export const generateQrCodeForLink = async (req, res) => {
  try {
    const { id } = req.params;
    const link = await Link.findById({_id: id});
    if (!link) {
      return res.status(404).json({ message: "Link not found" });
    }
    const backendUrl = `${process.env.BACKEND_URL || "http://localhost:5000/api"}/${link.shortId}`;
    const qrCodeDataUrl = await QRCode.toDataURL(backendUrl, {
      type: "image/png",
      width: 100,
      margin: 1,
      color: {
        dark: "#000000",
        light: "#ffffff",
      },
    });
    link.qrCode = qrCodeDataUrl;
    console.log(link,"link with qr code");
    await link.save();
    res.status(200).json({
      message: "QR code generated successfully",
      redirectUrl: backendUrl,
      qrCode: qrCodeDataUrl,
    });
  } catch (error) {
    console.error("Error generating QR code:", error);
    res.status(500).json({ message: "Internal server error", error: error.message });
  }
};


