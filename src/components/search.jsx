import React from 'react'

const search = (props) => {
  let {searchTerm,setSearchTerm} = props  
  return (
    <div className="search">
       <div>
        <img src="search.svg" alt="search" />
        <input type="text" placeholder='search a movie' value={searchTerm} onChange={(event)=>setSearchTerm(event.target.value)} />
        </div> 
      
    </div>
  )
}

export default search
