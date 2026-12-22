// Each check pairs the function arguments with the expected return value.
export const labs = [
  {
    id:'checkout', title:'Fix the checkout bug', icon:'Bug', color:'red', type:'Debugging', minutes:15,
    description:'Customers are being charged the wrong amount. Debug the cart logic and make every test pass.',
    spec:'Return the total in cents for every item in the cart. Each price is for one unit. An empty cart should cost zero.',
    starter:`function checkout(cart) {
  let total = 0;
  for (const item of cart) {
    total = item.price;
  }
  return total;
}`,
    hint:'Track the running total after each iteration. Multiply the unit price by the quantity before adding it.',
    tests:[[[[{price:500, quantity:1}]],500],[[[{price:200,quantity:3}]],600],[[[{price:200,quantity:2},{price:350,quantity:1}]],750],[[[]],0]]
  },
  {
    id:'signup', title:'Validate a signup form', icon:'ShieldCheck', color:'violet', type:'Form validation', minutes:20,
    description:'Catch invalid emails and weak passwords before users create an account.',
    spec:'Return true only when the email has exactly one @, a nonempty name, a domain with at least two nonempty dot-separated parts, and no whitespace. Require at least 8 password characters including a digit.',
    starter:`function validate(email, password) {
  // Check both fields
  return true;
}`,
    hint:'Split the email at @, then split the domain at dots. Use /\\d/.test(password) to check for a digit.',
    tests:[[['sam@dev.io','abcd1234'],true],[['sam@dev','abcd1234'],false],[['sam@dev.io','password'],false],[['sam@dev.io','abc1'],false],[['a@@b.co','abcd1234'],false],[['a @b.co','abcd1234'],false],[['a@b..co','abcd1234'],false],[['@b.co','abcd1234'],false],[['a@b.co.uk','1longword'],true]]
  },
  {
    id:'inventory', title:'Filter product inventory', icon:'Boxes', color:'teal', type:'Data handling', minutes:15,
    description:'Show shoppers only the products in stock and within their budget.',
    spec:'Return the names of products with stock greater than zero and a price at or below the budget. Preserve the original order.',
    starter:`function available(products, budget) {
  return products.map(p => p.name);
}`,
    hint:'Use filter before map. Both the stock and price conditions must hold.',
    tests:[[[[{name:'Pen',price:3,stock:0}],5],[]],[[[{name:'Bag',price:30,stock:2},{name:'Pad',price:5,stock:1}],5],['Pad']],[[[],0],[]],[[[{name:'Tea',price:2,stock:1},{name:'Cup',price:4,stock:6}],8],['Tea','Cup']]]
  },
  {
    id:'api', title:'Handle API errors', icon:'Unplug', color:'orange', type:'API integration', minutes:25, medium:true,
    description:'Keep a user dashboard working when its API returns unexpected responses.',
    spec:'Given a response object or null, return "Sign in" for status 401. For a 2xx status return data.name if it is a nonempty string. Return "Unavailable" in every other case.',
    starter:`function displayName(response) {
  return response.data.name;
}`,
    hint:'Check for a missing response first. Optional chaining can safely read data?.name.',
    tests:[[[{status:200,data:{name:'Jo'}}],'Jo'],[[null],'Unavailable'],[[{status:401}],'Sign in'],[[{status:503,data:{name:'Old'}}],'Unavailable'],[[{status:204}],'Unavailable'],[[{status:201,data:{name:'Ali'}}],'Ali'],[[{status:200,data:{name:3}}],'Unavailable']]
  },
  {
    id:'duplicates',title:'Remove duplicate signups',icon:'Users',color:'teal',type:'Data handling',minutes:20,
    description:'Clean a newsletter list so every subscriber gets one email.',
    spec:'Trim surrounding spaces, convert emails to lowercase, skip blanks and remove duplicates. Keep the first occurrence of each address in order.',
    starter:`function clean(emails) {
  return emails;
}`,
    hint:'A Set keeps unique values in insertion order. Convert it back to an array.',
    tests:[[[[' B@a.io ','b@a.io','a@b.io']],['b@a.io','a@b.io']],[[[' ','']],[]],[[[]],[]],[[['a','b','a']],['a','b']]]
  },
  {
    id:'search',title:'Repair the search bar',icon:'Search',color:'violet',type:'Debugging',minutes:15,
    description:'Make search results consistent across capitalization and extra spaces.',
    spec:'Return all names containing the query, ignoring case and trimming the query. Return all names for a blank query. Keep original spelling and order.',
    starter:`function search(names, query) {
  return names.filter(name => name === query);
}`,
    hint:'Use includes on lowercase copies while filtering the original names.',
    tests:[[[['Ada','Adam','Grace'],' ad '],['Ada','Adam']],[[['Jo'],''],['Jo']],[[['Jane'],'NE'],['Jane']],[[['Bo'],'x'],[]]]
  }
]

export const project = {
  id:'dispatch',title:'Build a support ticket queue',icon:'Layers',color:'violet',type:'Project',minutes:45,medium:true,
  description:'Build the logic that decides which customer support tickets an agent sees next.',
  spec:'Return up to limit open ticket IDs. Skip closed tickets, put urgent tickets ahead of normal ones, and show the oldest first within each priority. A smaller created value means an older ticket. The limit is a nonnegative integer.',
  starter:`function queue(tickets, limit) {
  // 1. Select open tickets
  // 2. Rank by urgency, then creation time
  // 3. Limit the queue and return IDs
  return [];
}`,
  hint:'Filter first. In your sort comparator, compare urgency as numbers in descending order, then created in ascending order. Slice before mapping to IDs.',
  tests:[]
}
const a={id:1,closed:false,urgent:false,created:1}, b={...a,id:2,urgent:true,created:3}, c={...b,id:3,created:2}, d={...b,id:4,closed:true}
project.tests=[[[[a,d],3],[1]],[[[a,b],2],[2,1]],[[[b,c],2],[3,2]],[[[b,d,a,c],2],[3,2]],[[[a],0],[]],[[[],4],[]]]
export const tasks=[...labs,project]
