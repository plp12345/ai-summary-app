## Section 6: Supabase Object Store
Supabase is an open-source Firebase alternative that provides developers with a complete backend-as-a-service platform centered around PostgreSQL, a powerful relational database system offering full SQL capabilities, real-time subscriptions, and robust extensions for scalable data management. Its object storage is an S3-compatible service designed for storing and serving files like images, videos, and user-generated content.

Website: https://supabase.com/

**Requirements**:
- Build a document upload and file management system powered by Supabase. The backend will include API endpoints to interact with Supabse.
- **Note:** The detailed requirement will be discussed in week 4 lecture.
- Make regular commits to the repository and push the update to Github.
- Capture and paste the screenshots of your steps during development and how you test the app. Show a screenshot of the documents stored in your Supabase Object Database.

Test the app in your local development environment, then deploy the app to Vercel and ensure all functionality works as expected in the deployed environment.

**Steps with major screenshots:**

> [your steps and screenshots go here]

1.Set up Supabase Storage bucket
![alt text](<截屏2026-02-26 19.09.57.png>)

2.Configure AI API key using environment variables
![alt text](bf1ab66a2c5c4dde2f59d7db78b3974a.jpg)

3.Run the app in the local development environment
![alt text](<截屏2026-02-26 21.40.05-1.png>)

4.Upload, list, and delete documents using Supabase Object Store
![alt text](<截屏2026-02-26 21.40.05-2.png>)
![alt text](<截屏2026-02-26 21.40.22.png>)

## Section 7: AI Summary for documents
**Requirements:**  
- **Note:** The detailed requirement will be discussed in week 4 lecture.
- Make regular commits to the repository and push the update to Github.
- Capture and paste the screenshots of your steps during development and how you test the app.
- The app should be mobile-friendly and have a responsive design.
- **Important:** You should securely handlle your API keys when pushing your code to GitHub and deploying your app to the production.
- When testing your app, try to explore some tricky and edge test cases that AI may miss. AI can help generate basic test cases, but it's the human expertise to  to think of the edge and tricky test cases that AI cannot be replace. 

Test the app in your local development environment, then deploy the app to Vercel and ensure all functionality works as expected in the deployed environment. 


**Steps with major screenshots:**

> [your steps and screenshots go here]

1.Add AI summary feature and protect API keys
![alt text](<截屏2026-02-26 22.02.58.png>)

2.Configure AI API key using environment variables
![alt text](bf1ab66a2c5c4dde2f59d7db78b3974a.jpg)

3.Test AI summary on document
![alt text](<截屏2026-02-26 22.03.05.png>)
![alt text](<截屏2026-02-26 22.07.40.png>)
![alt text](<截屏2026-02-27 14.01.38.png>)

4.Verify database integration in the deployed environment
![alt text](<截屏2026-02-27 13.59.37.png>)
![alt text](<截屏2026-02-27 14.02.16.png>)
![alt text](<截屏2026-02-27 14.02.28.png>)

## Section 8: Database Integration with Supabase  
**Requirements:**  
- Enhance the app to integrate with the Postgres database in Supabase to store the information about the documents and the AI generated summary.
- Make regular commits to the repository and push the update to Github.
- Capture and paste the screenshots of your steps during development and how you test the app.. Show a screenshot of the data stored in your Supabase Postgres Database.

Test the app in your local development environment, then deploy the app to Vercel and ensure all functionality works as expected in the deployed environment.

**Steps with major screenshots:**

> [your steps and screenshots go here]

1.Create a metadata table in Supabase Postgres
![alt text](<截屏2026-02-27 13.16.12.png>)

2.Test database insert and update in the local environment
![alt text](<截屏2026-02-27 13.25.27-1.png>)
![alt text](<截屏2026-02-27 13.24.13.png>)

## Section 9: Additional Features [OPTIONAL]
Implement at least one additional features that you think is useful that can better differentiate your app from others. Describe the feature that you have implemented and provide a screenshot of your app with the new feature.

> [Description of your additional features with screenshot goes here]
