const express = require('express');
const fetch = require('node-fetch');
const cors = require('cors');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(express.json());

app.get('/api/leetcode/:username', async (req, res) => {
    const { username } = req.params;
    
    const query = `
        query getUserProfile($username: String!) {
            matchedUser(username: $username) {
                userCalendar {
                    streak
                    submissionCalendar
                }
                submitStats: submitStatsGlobal {
                    acSubmissionNum {
                        difficulty
                        count
                    }
                }
            }
            userContestRanking(username: $username) {
                rating
                globalRanking
                topPercentage
            }
        }
    `;

    try {
        console.log(`Fetching LeetCode data for: ${username}...`);
        const response = await fetch('https://leetcode.com/graphql', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Referer': 'https://leetcode.com',
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            },
            body: JSON.stringify({
                query: query,
                variables: { username }
            })
        });

        const result = await response.json();
        
        if (!result.data || !result.data.matchedUser) {
            console.error('LeetCode Error:', result.errors || 'User not found');
            return res.status(404).json({ error: 'User not found or LeetCode API error', details: result.errors });
        }

        const user = result.data.matchedUser;
        const contest = result.data.userContestRanking;
        const stats = user.submitStats.acSubmissionNum;

        // Safely parse calendar
        let calendarData = {};
        try {
            calendarData = typeof user.userCalendar.submissionCalendar === 'string' 
                ? JSON.parse(user.userCalendar.submissionCalendar) 
                : user.userCalendar.submissionCalendar;
        } catch (e) {
            console.error('Calendar parse error:', e);
        }

        const formattedData = {
            totalSolved: stats.find(s => s.difficulty === 'All')?.count || 0,
            easySolved: stats.find(s => s.difficulty === 'Easy')?.count || 0,
            mediumSolved: stats.find(s => s.difficulty === 'Medium')?.count || 0,
            hardSolved: stats.find(s => s.difficulty === 'Hard')?.count || 0,
            streak: user.userCalendar?.streak || 0,
            calendar: calendarData,
            rating: contest ? Math.round(contest.rating) : 0,
            globalRanking: contest ? contest.globalRanking : 0
        };

        console.log('Successfully fetched and formatted data.');
        res.json(formattedData);
    } catch (error) {
        console.error('Proxy Server Error:', error);
        res.status(500).json({ error: 'Failed to fetch data from LeetCode', message: error.message });
    }
});


app.listen(PORT, () => {
    console.log(`LeetCode Proxy Server running on http://localhost:${PORT}`);
});
