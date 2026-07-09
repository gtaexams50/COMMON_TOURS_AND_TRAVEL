async function run() {
  try {
    const res = await fetch('http://localhost:5000/api/v1/packages/slug/amazing-kashi-tour-with-ayodhya-prayagraj');
    console.log('Status:', res.status);
    const data = await res.json();
    console.log('Package Data keys:', Object.keys(data.data.package));
    console.log('faqs field value:', JSON.stringify(data.data.package.faqs, null, 2));
  } catch (error) {
    console.error('Error fetching:', error.message);
  }
}

run();
