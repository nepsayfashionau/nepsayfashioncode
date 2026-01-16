import Header from "../components/common/Header"
import Hero from "../components/home/Hero"
import FeaturedProducts from "../components/products/FeaturedProducts"
import NewProducts from "../components/products/NewProducts"

function Home() {
  return (
    <>
        <Hero />    
        <NewProducts />
        <FeaturedProducts />
    </>
  )
}

export default Home
