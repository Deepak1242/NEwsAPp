export default function handler(req: any, res: any) {
    res.setHeader("Access-Control-Allow-Origin", "*");

    res.status(200).json({
        status: "ok",
        timestamp: new Date().toISOString(),
        apiKeyConfigured: !!process.env.MEDIASTACK_API_KEY,
    });
}
