const express = require("express");
const cors = require("cors");
const axios = require("axios");
require("dotenv").config();

const app = express();

// =====================================
// MIDDLEWARE
// =====================================

app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// =====================================
// ANALYTICS
// =====================================

let totalConversations = 0;

// =====================================
// APPOINTMENT BOOKING STATE
// =====================================

let bookingState = {

    waitingForPurpose: false,
    waitingForDate: false,
    waitingForTime: false,

    purpose: "",
    date: "",
    time: ""

};

// =====================================
// HOME ROUTE
// =====================================

app.get("/", (req, res) => {

    res.sendFile(
        __dirname + "/public/chatbot.html"
    );

});

// =====================================
// CHATBOT ROUTE
// =====================================

app.post("/chat", async (req, res) => {

    try {

        const userMessage =
        req.body.message.toLowerCase();

        totalConversations++;

        // =====================================
        // ACADEMIC APPOINTMENT BOOKING
        // =====================================

        if(
            userMessage.includes("book appointment") ||
            userMessage.includes("appointment") ||
            userMessage.includes("advisor")
        ){

            bookingState.waitingForPurpose = true;

            return res.json({

                reply:
                `🎓 Academic Advisor Appointment Booking

                <br><br>

                Please provide purpose of meeting.

                <br><br>

                Example:
                <br>
                • Course Selection
                <br>
                • Academic Planning
                <br>
                • Career Guidance`

            });

        }

        // =====================================
        // GET PURPOSE
        // =====================================

        if(bookingState.waitingForPurpose){

            bookingState.purpose =
            req.body.message;

            bookingState.waitingForPurpose =
            false;

            bookingState.waitingForDate =
            true;

            return res.json({

                reply:
                `✅ Purpose Selected:
                ${bookingState.purpose}

                <br><br>

                📅 Please provide meeting date.`

            });

        }

        // =====================================
        // GET DATE
        // =====================================

        if(bookingState.waitingForDate){

            bookingState.date =
            req.body.message;

            bookingState.waitingForDate =
            false;

            bookingState.waitingForTime =
            true;

            return res.json({

                reply:
                `✅ Date Selected:
                ${bookingState.date}

                <br><br>

                ⏰ Please provide meeting time.`

            });

        }

        // =====================================
        // GET TIME
        // =====================================

        if(bookingState.waitingForTime){

            bookingState.time =
            req.body.message;

            bookingState.waitingForTime =
            false;

            return res.json({

                reply:
                `🎓 Academic Advisor Appointment Confirmed!

                <br><br>

                👨‍🏫 Advisor:
                Dr. Sharma

                <br>

                📚 Purpose:
                ${bookingState.purpose}

                <br>

                📅 Date:
                ${bookingState.date}

                <br>

                ⏰ Time:
                ${bookingState.time}

                <br>

                📍 Meeting Mode:
                Online Academic Counseling Session`

            });

        }

        // =====================================
        // COURSE RECOMMENDATION
        // =====================================

        if(
            userMessage.includes("course") ||
            userMessage.includes("recommend")
        ){

            return res.json({

                reply:
                `📚 Recommended Courses:

                <br><br>

                ✅ Artificial Intelligence

                <br>

                ✅ Machine Learning

                <br>

                ✅ Cloud Computing

                <br>

                ✅ Data Science

                <br>

                ✅ Cyber Security`

            });

        }

        // =====================================
        // ACADEMIC PLANNING
        // =====================================

        if(
            userMessage.includes("plan") ||
            userMessage.includes("study")
        ){

            return res.json({

                reply:
                `📝 Academic Study Plan:

                <br><br>

                Semester 1 →
                Programming Fundamentals

                <br>

                Semester 2 →
                Data Structures & DBMS

                <br>

                Semester 3 →
                Artificial Intelligence & ML

                <br>

                Semester 4 →
                Final Year Project & Internship`

            });

        }

        // =====================================
        // KNOWLEDGE BASE
        // =====================================

        if(
            userMessage.includes("attendance")
        ){

            return res.json({

                reply:
                `📖 Attendance Policy:

                <br><br>

                Students must maintain
                minimum 75% attendance.`

            });

        }

        if(
            userMessage.includes("exam")
        ){

            return res.json({

                reply:
                `📝 Examination Policy:

                <br><br>

                Students must carry
                ID card during exams.`

            });

        }

        if(
            userMessage.includes("credit")
        ){

            return res.json({

                reply:
                `🎓 Graduation Requirement:

                <br><br>

                Students require
                120 credits for graduation.`

            });

        }

        // =====================================
        // SENTIMENT ANALYSIS
        // =====================================

        if(
            userMessage.includes("good") ||
            userMessage.includes("great")
        ){

            return res.json({

                reply:
                "😊 Thank you for your positive feedback!"

            });

        }

        if(
            userMessage.includes("bad") ||
            userMessage.includes("poor")
        ){

            return res.json({

                reply:
                "😔 Sorry for the inconvenience. We will improve our service."

            });

        }

        // =====================================
        // OPENROUTER AI INTEGRATION
        // =====================================

        const response =
        await axios.post(

            "https://openrouter.ai/api/v1/chat/completions",

            {

                model:
                "openai/gpt-3.5-turbo",

                messages: [

                    {
                        role: "system",

                        content:
                        `
                        You are an AI Academic Advising Chatbot.

                        Help students with:
                        - Academic advising
                        - Course recommendations
                        - Academic planning
                        - University policies
                        - Student guidance
                        - Academic appointment scheduling
                        `
                    },

                    {
                        role: "user",

                        content:
                        req.body.message
                    }

                ]

            },

            {

                headers: {

                    "Authorization":
                    `Bearer ${process.env.OPENROUTER_API_KEY}`,

                    "Content-Type":
                    "application/json",

                    "HTTP-Referer":
                    "http://localhost:3000",

                    "X-Title":
                    "Academic Advising Chatbot"

                }

            }

        );

        const botReply =

        response.data
        .choices[0]
        .message
        .content;

        res.json({

            reply: botReply

        });

    }

    catch(error){

        console.log(error.response?.data || error);

        res.status(500).json({

            reply:
            "❌ Chatbot Server Error"

        });

    }

});

// =====================================
// ANALYTICS ROUTE
// =====================================

app.get("/analytics", (req, res) => {

    res.json({

        totalConversations

    });

});

// =====================================
// START SERVER
// =====================================

const PORT = 3000;

app.listen(PORT, () => {

    console.log(
    `Server running on http://localhost:${PORT}`
    );

});