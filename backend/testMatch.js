const { matchResume } = require('./controllers/jobController');

const req = {
    body: { resumeText: "Experienced Data Scientist with Python, Machine Learning, and Tensorflow expertise." },
    file: null
};

const res = {
    status: function(s) {
        this.statusCode = s;
        return this;
    },
    json: function(j) {
        console.log("Status:", this.statusCode);
        console.log("Response:", j);
    }
};

matchResume(req, res).then(() => console.log("Done")).catch(console.error);
