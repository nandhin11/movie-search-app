import { Client, Databases, Query,ID } from "appwrite";

const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID;
const COLLECTION_ID = import.meta.env.VITE_APPWRITE_COLLECTION_ID;
const PROJECT_ID = import.meta.env.VITE_APPWRITE_PROJECT_ID;

const client = new Client()
.setEndpoint('https://nyc.cloud.appwrite.io/v1')
.setProject(PROJECT_ID)

const database = new Databases(client)

export const updateSearchCount = async (searchTerm,movie) => {
console.log(DATABASE_ID, COLLECTION_ID, PROJECT_ID);
// 1. use appwrite sdk to connect to the appwrite server
// 2. fetch the document with the search term
try{

 const result = await database.listDocuments(DATABASE_ID, COLLECTION_ID, [
    Query.equal('searchTerm', searchTerm)
 ])

 if(result.documents.length > 0){
    const doc = result.documents[0];

    await database.updateDocument(DATABASE_ID, COLLECTION_ID, doc.$id, {count: doc.count + 1})
    console.log('Search count updated for', searchTerm);
 }else{
    await database.createDocument(DATABASE_ID,COLLECTION_ID,ID.unique(),{searchTerm,count:1,movie_id: movie?.id || null,poster_url:`https://image.tmdb.org/t/p/w500/${movie.poster_path}`})
 }


}catch(error){
  console.log('Error updating search count:', error);
}
// 3. if the document exists, update the search count
// 4. if the document does not exist, create a new document with search count 1


}

export const getTrendingMovies = async () => {
    try{
        const result = await database.listDocuments(DATABASE_ID,COLLECTION_ID,[
        Query.limit(5),
        Query.orderDesc('count')
        ])
      return result.documents;
        
    }
    catch(error){
        console.log('Error getting trending movies:', error);
    }
}
