

import React, { useEffect, useState } from 'react'
import Search from './components/search'
import Loader from './components/loader'
import MovieCard from './components/movieCard'

import { useDebounce } from 'react-use'
import { updateSearchCount,getTrendingMovies } from './appwrite.js'

const API_BASE_URL = 'https://api.themoviedb.org/3'
const API_KEY = import.meta.env.VITE_TMDB_API_KEY
const API_OPTIONS = {
  method:'GET',
  headers:{
    accept:'application/json',
    'Content-Type':'application/json',
    Authorization:`Bearer ${API_KEY}`
  }
}


const App = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [debounceSearchTerm, setDebounceSearchTerm] = useState(searchTerm);

  useDebounce(()=> setDebounceSearchTerm(searchTerm),500,[searchTerm])

  const fetchMovies = async (query) => {
    setLoading(true);
    setErrorMessage('');
    try{
    const endpoint =  query? `${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}` :`${API_BASE_URL}/discover/movie?sort_by=popularity.desc`;
    const response = await fetch(endpoint, API_OPTIONS);
    if(!response.ok){
      throw new Error('Network response was not ok');
    }

    const data = await response.json();

    if(data.Response === 'False'){
      setErrorMessage(data.Error || 'Error fetching movies');
      setMovies([]);
      return;
    }
    else{
      setMovies(data.results ||[]);
      setErrorMessage('');

      // Update search count in Appwrite database if there's a search term
      if(query && data.results.length > 0) {
        updateSearchCount(query, data.results[0]);
      }
    }
  
    }catch(error){
      console.log(`Error fetching movies ${error}`);
      setErrorMessage('Failed to fetch movies. Please try again later.');
    }finally{
      setLoading(false);
    }
  }

  const fetchTrendingMovies = async () =>{
    try{
      const movies = await getTrendingMovies()
      setTrendingMovies(movies || [])
    }catch(error){
      console.log('Error fetching trending movies:', error);
    }
  }

  useEffect(()=>{
    fetchMovies(debounceSearchTerm);
    console.log('Fetching movies...');
    
  },[debounceSearchTerm])

  useEffect(()=>{
    fetchTrendingMovies();
  },[])

  return (
    <main>
    <div className="pattern"/>
    <div className="wrapper">
      <header>
      <img src="./hero-img.png" alt="Hero" />
      <h1>Find <span className='text-gradient'>Movies</span> You'll Love</h1>
       
       <Search searchTerm = {searchTerm} setSearchTerm ={setSearchTerm}/>

      </header>
       {trendingMovies.length > 0 && (
        <section className="trending">
        <h2>🔥 Trending Searches</h2>
        <ul>
          {trendingMovies.map((movie,index)=>(
            <li key={movie.$id}>
              <p>{index+1}</p>
              <img src={movie.poster_url} alt={movie.title} />
            </li>
          ))}
        </ul>
        </section>
       )}
      <section className='all-movies'>
      <h2 className='mt-[20px]'>All Movies</h2>
       {
       loading ? (<Loader/>):errorMessage ? (<p className="text-red-500">{errorMessage}</p>):
       (
        <ul>
         {movies.map((movie)=>(
         <MovieCard key = {movie.id} movie={movie}/>
         ))}
        </ul>
       )
       }
      </section>
    </div>
    </main>
    
  )
}

export default App
