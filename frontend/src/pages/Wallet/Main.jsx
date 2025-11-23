import Wallet from "./Wallet";


function Main() {
  return (
    <>
    <div className="Main">
      <div className="side"></div>
      <div className="vr"></div>
      <div style={{height:"90vh",overflow:"scroll",scrollbarWidth: 'none',flex:1,backgroundColor:"#fff", // for Firefox
            msOverflowStyle: 'none', // for IE and Edge
            '&::-webkit-scrollbar': {
             display: 'none'
            }}}>
        <Wallet/>
      </div>
    </div>
    </>
  );
}
export default Main;