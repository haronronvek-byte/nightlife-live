import { useEffect, useState } from "react";

import {
    View,
    Text,
    TextInput,
    Pressable,
    ScrollView,
    Alert,
    Image,
    Switch,
} from "react-native";

// @ts-ignore
import { Picker } from "@react-native-picker/picker";

import { useRouter } from "expo-router";

import { getVenues }
    from "@/src/services/venueService";

import { createEvent }
    from "@/src/services/eventService";

/* TYPES */

type Venue = {
    id: string;
    name?: string;
};

export default function CreateEventScreen() {

    const router =
        useRouter();

    const [venues, setVenues] =
        useState<Venue[]>([]);

    const [venueId, setVenueId] =
        useState<string>("");

    const [title, setTitle] =
        useState("");

    const [description,
        setDescription] =
        useState("");

    const [image, setImage] =
        useState("");

    const [date, setDate] =
        useState("");

    const [price, setPrice] =
        useState("");

    const [category,
        setCategory] =
        useState("");

    const [musicGenres,
        setMusicGenres] =
        useState("");

    const [tags, setTags] =
        useState("");

    const [dressCode,
        setDressCode] =
        useState("");

    const [ageRequirement,
        setAgeRequirement] =
        useState("");

    const [capacity,
        setCapacity] =
        useState("");

    const [featured,
        setFeatured] =
        useState(false);

    const [loading,
        setLoading] =
        useState(false);

    /* 🔥 LOAD VENUES */

    useEffect(() => {

        loadVenues();

    }, []);

    const loadVenues =
        async () => {

            try {

                const data =
                    await getVenues();

                setVenues(data);

                if (
                    data.length > 0
                ) {

                    setVenueId(
                        data[0].id
                    );
                }

            } catch (error) {

                console.log(
                    error
                );
            }
        };

    /* 🚀 CREATE EVENT */

    const handleCreateEvent =
        async () => {

            if (
                !venueId ||
                !title ||
                !description ||
                !date
            ) {

                Alert.alert(
                    "Missing Fields",
                    "Please complete all required fields."
                );

                return;
            }

            try {

                setLoading(true);

                const eventId =
                    await createEvent({
                        venueId,

                        title,

                        description,

                        image,

                        date,

                        price:
                            Number(
                                price || 0
                            ),

                        category,

                        musicGenres:
                            musicGenres
                                .split(",")
                                .map(
                                    (
                                        item
                                    ) =>
                                        item.trim()
                                )
                                .filter(
                                    Boolean
                                ),

                        tags:
                            tags
                                .split(",")
                                .map(
                                    (
                                        item
                                    ) =>
                                        item.trim()
                                )
                                .filter(
                                    Boolean
                                ),

                        dressCode,

                        ageRequirement:
                            Number(
                                ageRequirement || 18
                            ),

                        capacity:
                            Number(
                                capacity || 0
                            ),

                        featured,
                    });

                Alert.alert(
                    "Success",
                    "Event created successfully!"
                );

                router.replace({
                    pathname:
                        "/events/[eventId]",

                    params: {
                        eventId,
                    },
                });

            } catch (error) {

                console.log(
                    error
                );

                Alert.alert(
                    "Error",
                    "Failed to create event"
                );

            } finally {

                setLoading(false);
            }
        };

    return (

        <ScrollView
            style={{
                flex: 1,
                backgroundColor:
                    "#000",
            }}
            contentContainerStyle={{
                padding: 20,
                paddingTop: 60,
                paddingBottom: 140,
            }}
            showsVerticalScrollIndicator={
                false
            }
        >

            {/* 🎉 TITLE */}

            <Text
                style={{
                    color: "white",
                    fontSize: 36,
                    fontWeight: "700",
                    marginBottom: 30,
                }}
            >
                Create Event
            </Text>

            {/* 🏙️ VENUE */}

            <Text
                style={{
                    color: "#aaa",
                    marginBottom: 8,
                }}
            >
                Venue
            </Text>

            <View
                style={{
                    backgroundColor:
                        "#111",

                    borderRadius: 16,

                    marginBottom: 20,

                    overflow:
                        "hidden",
                }}
            >

                <Picker
                    selectedValue={
                        venueId
                    }
                    onValueChange={(
                        itemValue: string
                    ) => {

                        setVenueId(
                            itemValue
                        );
                    }}
                    dropdownIconColor="white"
                    style={{
                        color: "white",
                    }}
                >

                    {venues.map(
                        (venue) => (

                            <Picker.Item
                                key={
                                    venue.id
                                }
                                label={
                                    venue.name
                                }
                                value={
                                    venue.id
                                }
                            />
                        )
                    )}

                </Picker>

            </View>

            {/* 🎉 EVENT TITLE */}

            <TextInput
                placeholder="Event title"
                placeholderTextColor="#777"
                value={title}
                onChangeText={
                    setTitle
                }
                style={styles.input}
            />

            {/* 📝 DESCRIPTION */}

            <TextInput
                placeholder="Description"
                placeholderTextColor="#777"
                value={
                    description
                }
                onChangeText={
                    setDescription
                }
                multiline
                style={[
                    styles.input,
                    {
                        minHeight:
                            120,

                        textAlignVertical:
                            "top",
                    },
                ]}
            />

            {/* 🖼️ IMAGE */}

            <TextInput
                placeholder="Event image URL"
                placeholderTextColor="#777"
                value={image}
                onChangeText={
                    setImage
                }
                style={styles.input}
            />

            {/* 🖼️ IMAGE PREVIEW */}

            {!!image && (

                <Image
                    source={{
                        uri: image,
                    }}
                    style={{
                        width: "100%",
                        height: 220,
                        borderRadius: 20,
                        marginBottom: 24,
                    }}
                />
            )}

            {/* 📅 DATE */}

            <TextInput
                placeholder="Friday 10PM"
                placeholderTextColor="#777"
                value={date}
                onChangeText={
                    setDate
                }
                style={styles.input}
            />

            {/* 💵 PRICE */}

            <TextInput
                placeholder="Ticket price"
                placeholderTextColor="#777"
                value={price}
                onChangeText={
                    setPrice
                }
                keyboardType="numeric"
                style={styles.input}
            />

            {/* 🎭 CATEGORY */}

            <TextInput
                placeholder="Category (Afrobeats, Student Night, VIP...)"
                placeholderTextColor="#777"
                value={category}
                onChangeText={
                    setCategory
                }
                style={styles.input}
            />

            {/* 🎧 MUSIC */}

            <TextInput
                placeholder="Music genres (House, Techno, DnB)"
                placeholderTextColor="#777"
                value={
                    musicGenres
                }
                onChangeText={
                    setMusicGenres
                }
                style={styles.input}
            />

            {/* 🏷️ TAGS */}

            <TextInput
                placeholder="Tags (Cocktails, Rooftop, Party)"
                placeholderTextColor="#777"
                value={tags}
                onChangeText={
                    setTags
                }
                style={styles.input}
            />

            {/* 👔 DRESS CODE */}

            <TextInput
                placeholder="Dress code"
                placeholderTextColor="#777"
                value={
                    dressCode
                }
                onChangeText={
                    setDressCode
                }
                style={styles.input}
            />

            {/* 🔞 AGE */}

            <TextInput
                placeholder="Age requirement"
                placeholderTextColor="#777"
                value={
                    ageRequirement
                }
                onChangeText={
                    setAgeRequirement
                }
                keyboardType="numeric"
                style={styles.input}
            />

            {/* 👥 CAPACITY */}

            <TextInput
                placeholder="Capacity"
                placeholderTextColor="#777"
                value={capacity}
                onChangeText={
                    setCapacity
                }
                keyboardType="numeric"
                style={styles.input}
            />

            {/* ⭐ FEATURED */}

            <View
                style={{
                    backgroundColor:
                        "#111",

                    borderRadius: 18,

                    padding: 18,

                    flexDirection:
                        "row",

                    justifyContent:
                        "space-between",

                    alignItems:
                        "center",

                    marginBottom: 30,
                }}
            >

                <View>

                    <Text
                        style={{
                            color:
                                "white",

                            fontSize:
                                17,

                            fontWeight:
                                "700",
                        }}
                    >
                        ⭐ Featured Event
                    </Text>

                    <Text
                        style={{
                            color:
                                "#777",

                            marginTop:
                                4,
                        }}
                    >
                        Show in trending
                    </Text>

                </View>

                <Switch
                    value={
                        featured
                    }
                    onValueChange={
                        setFeatured
                    }
                />

            </View>

            {/* 🚀 CREATE */}

            <Pressable
                disabled={loading}
                onPress={
                    handleCreateEvent
                }
                style={{
                    backgroundColor:
                        "#007AFF",

                    paddingVertical:
                        20,

                    borderRadius:
                        18,

                    alignItems:
                        "center",

                    opacity:
                        loading
                            ? 0.5
                            : 1,
                }}
            >

                <Text
                    style={{
                        color:
                            "white",

                        fontWeight:
                            "700",

                        fontSize:
                            18,
                    }}
                >
                    {loading
                        ? "Creating..."
                        : "Create Event"}
                </Text>

            </Pressable>

        </ScrollView>
    );
}

const styles = {

    input: {

        backgroundColor:
            "#111",

        color: "white",

        padding: 18,

        borderRadius: 16,

        marginBottom: 20,

        fontSize: 16,
    },
};