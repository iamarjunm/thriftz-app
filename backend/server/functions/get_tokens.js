const { createClient } = require('@sanity/client');

const client = createClient({
    projectId: 'd1luwhf2',
    dataset: 'production',
    apiVersion: '2024-01-01',
    token: 'skjrxgsL8YXlkxiwYXTISMRU3FLKyeGSboaLyd9ZnnFcdfP3EPrs750y3vaOilG8GxOcQEd8E7epCuDOeRD9T5oopG0H8gupZKwfyRAp46anXfxdkiL9Twx4cqK1hEmqyVZnNkb05D3hKbIqPM2v83SKQALjTsKKPJ5KVVD6igX6R3ZWDzX0',
    useCdn: false,
});

async function run() {
    // Check all userProfiles and see what fields they have 
    const allProfiles = await client.fetch(`*[_type == "userProfile"][0...5]{_id, uid, fullName, email, fcmToken}`);
    console.log("SAMPLE USER PROFILES:", JSON.stringify(allProfiles, null, 2));
}

run();
