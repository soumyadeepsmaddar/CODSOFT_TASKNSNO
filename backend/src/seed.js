import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';
import Job from './models/Job.js';

await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/job_board');
await Promise.all([User.deleteMany({}), Job.deleteMany({})]);
const employerPassword = 'Password123!';
const employer = await User.create({ name: 'Ava Rodriguez', email: 'employer@jobboard.com', password: employerPassword, role: 'employer', companyName: 'Northstar Labs', companyWebsite: 'https://northstar.example', location: 'San Francisco, CA' });
await User.create({ name: 'Jordan Lee', email: 'candidate@jobboard.com', password: employerPassword, role: 'jobseeker', location: 'Austin, TX', headline: 'Full-stack developer', skills: ['React','Node.js','MongoDB'] });
const jobs = [
 ['Senior Frontend Engineer','Northstar Labs','San Francisco, CA','Engineering','Remote','$140k - $175k','Build polished, accessible product experiences for customers worldwide.',['Lead frontend architecture','Mentor engineers','Collaborate with design'],['5+ years React experience','Strong CSS and testing skills'],['React','TypeScript','CSS']],
 ['Backend Node.js Developer','CloudPeak','Austin, TX','Engineering','Full-time','$120k - $150k','Create resilient APIs and distributed systems for a fast-growing cloud platform.',['Design REST APIs','Improve reliability','Review code'],['Node.js production experience','MongoDB knowledge'],['Node.js','Express','MongoDB']],
 ['Product Designer','Brightside','New York, NY','Design','Full-time','$105k - $135k','Shape end-to-end product experiences for modern financial tools.',['Own design flows','Run usability tests','Build design systems'],['Portfolio required','Figma expertise'],['Figma','UX','Design Systems']],
 ['Data Analyst','MetricFlow','Chicago, IL','Data','Full-time','$85k - $110k','Turn complex datasets into clear recommendations for business teams.',['Build dashboards','Write SQL','Present insights'],['SQL and BI experience','Strong communication'],['SQL','Tableau','Python']],
 ['Growth Marketing Intern','Launchly','Remote','Marketing','Internship','$25 - $35/hour','Support experiments across content, community, and paid channels.',['Analyze campaigns','Draft content','Track metrics'],['Curiosity and organization','Marketing coursework'],['SEO','Analytics','Content']],
 ['DevOps Engineer','Atlas Systems','Seattle, WA','Infrastructure','Contract','$70 - $95/hour','Automate infrastructure and improve developer delivery workflows.',['Maintain CI/CD','Manage cloud resources','Improve observability'],['AWS or Azure experience','Container knowledge'],['AWS','Docker','Kubernetes']]
];
for (const [title,company,location,category,jobType,salary,description,responsibilities,qualifications,skills] of jobs) await Job.create({ employer: employer._id,title,company,location,category,jobType,salary,description,responsibilities,qualifications,skills });
console.log('Demo users and jobs created');
console.log('Employer: employer@jobboard.com / Password123!');
console.log('Candidate: candidate@jobboard.com / Password123!');
await mongoose.disconnect();
