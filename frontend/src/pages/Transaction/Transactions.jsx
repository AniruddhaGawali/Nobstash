import Table from "./Table";


function Transaction() {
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
        <Table/>
      </div>
    </div>
    </>
  );
}
export default Transaction;